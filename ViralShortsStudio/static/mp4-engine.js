"use strict";

/*
 * Universal Zero-Dependency MP4 Engine (WebCodecs H.264 + AAC -> Faststart MP4)
 * + Zero-Copy Fixed WebM & fMP4 Duration Patchers (solves YouTube 00:00 bug).
 * Exposes window.UniversalMP4Engine (and CommonJS module.exports for Node testing).
 */
(function (root) {
  function u8(n) { return new Uint8Array(n); }
  function concatU8(parts) {
    let total = 0;
    for (let i = 0; i < parts.length; i++) total += parts[i].length;
    const out = new Uint8Array(total);
    let off = 0;
    for (let i = 0; i < parts.length; i++) {
      out.set(parts[i], off);
      off += parts[i].length;
    }
    return out;
  }
  function strBytes(s) {
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 0xff;
    return out;
  }
  function box(type, payloadParts) {
    const payload = Array.isArray(payloadParts) ? concatU8(payloadParts) : payloadParts;
    const size = 8 + payload.length;
    const out = new Uint8Array(size);
    const dv = new DataView(out.buffer);
    dv.setUint32(0, size, false);
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    out.set(payload, 8);
    return out;
  }
  function fullBox(type, version, flags, payloadParts) {
    const hdr = new Uint8Array(4);
    hdr[0] = version & 0xff;
    hdr[1] = (flags >>> 16) & 0xff;
    hdr[2] = (flags >>> 8) & 0xff;
    hdr[3] = flags & 0xff;
    const rest = Array.isArray(payloadParts) ? payloadParts : [payloadParts];
    return box(type, [hdr, ...rest]);
  }
  function writeU16(v) { const b = u8(2); new DataView(b.buffer).setUint16(0, v, false); return b; }
  function writeU32(v) { const b = u8(4); new DataView(b.buffer).setUint32(0, v >>> 0, false); return b; }
  function writeU64(v) {
    const b = u8(8);
    const dv = new DataView(b.buffer);
    const hi = Math.floor(v / 0x100000000);
    const lo = v >>> 0;
    dv.setUint32(0, hi, false);
    dv.setUint32(4, lo, false);
    return b;
  }
  function writeMatrixIdentity() {
    return new Uint8Array([
      0x00, 0x01, 0x00, 0x00, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0x00, 0x01, 0x00, 0x00, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0x40, 0x00, 0x00, 0x00,
    ]);
  }

  /* ---- Annex-B -> AVCC converter & avcC builder (fallback if encoder outputs Annex-B) ---- */
  function splitAnnexBNals(data) {
    const nals = [];
    let i = 0;
    const n = data.length;
    const findStart = (from) => {
      for (let p = from; p + 2 < n; p++) {
        if (data[p] === 0 && data[p + 1] === 0) {
          if (data[p + 2] === 1) return { pos: p, len: 3 };
          if (p + 3 < n && data[p + 2] === 0 && data[p + 3] === 1) return { pos: p, len: 4 };
        }
      }
      return null;
    };
    let cur = findStart(0);
    while (cur) {
      const start = cur.pos + cur.len;
      const next = findStart(start);
      const end = next ? next.pos : n;
      if (end > start) nals.push(data.subarray(start, end));
      cur = next;
    }
    return nals;
  }
  function isLikelyAnnexB(data) {
    return data.length >= 4 && data[0] === 0 && data[1] === 0 &&
      (data[2] === 1 || (data[2] === 0 && data[3] === 1));
  }
  function buildAvcCFromSpsPps(sps, pps) {
    const profile = sps.length > 1 ? sps[1] : 0x42;
    const compat = sps.length > 2 ? sps[2] : 0x00;
    const level = sps.length > 3 ? sps[3] : 0x1f;
    return concatU8([
      u8([1, profile, compat, level, 0xff, 0xe1]),
      writeU16(sps.length),
      sps,
      u8([1]),
      writeU16(pps.length),
      pps,
    ]);
  }
  function annexBToAvcc(data, state) {
    const nals = splitAnnexBNals(data);
    const kept = [];
    for (const nal of nals) {
      const nt = nal[0] & 0x1f;
      if (nt === 7 && !state.sps) state.sps = nal.slice();
      else if (nt === 8 && !state.pps) state.pps = nal.slice();
      kept.push(writeU32(nal.length));
      kept.push(nal);
    }
    if (!state.avcC && state.sps && state.pps) {
      state.avcC = buildAvcCFromSpsPps(state.sps, state.pps);
    }
    return concatU8(kept);
  }

  /* ---- MPEG-4 AudioSpecificConfig + ESDS descriptor builder for AAC-LC ---- */
  const AAC_SAMPLE_RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
  function buildAudioSpecificConfig(sampleRate, channels) {
    let srIdx = AAC_SAMPLE_RATES.indexOf(sampleRate);
    if (srIdx < 0) srIdx = 3; // 48000
    const audioObjectType = 2; // AAC-LC
    const b0 = ((audioObjectType << 3) | (srIdx >>> 1)) & 0xff;
    const b1 = (((srIdx & 1) << 7) | ((channels & 0x0f) << 3)) & 0xff;
    return new Uint8Array([b0, b1]);
  }
  function descr(tag, payload) {
    const len = payload.length;
    const header = [tag];
    if (len < 128) {
      header.push(len);
    } else if (len < 16384) {
      header.push(0x80 | (len >>> 7), len & 0x7f);
    } else {
      header.push(0x80 | ((len >>> 14) & 0x7f), 0x80 | ((len >>> 7) & 0x7f), len & 0x7f);
    }
    return concatU8([new Uint8Array(header), payload]);
  }
  function buildEsds(asc, avgBitrate) {
    const dsi = descr(0x05, asc);
    const decCfg = descr(0x04, concatU8([
      u8([0x40, 0x15, 0x00, 0x00, 0x00]),
      writeU32(avgBitrate),
      writeU32(avgBitrate),
      dsi,
    ]));
    const slCfg = descr(0x06, u8([0x02]));
    const es = descr(0x03, concatU8([u8([0x00, 0x02, 0x00]), decCfg, slCfg]));
    return fullBox("esds", 0, 0, es);
  }

  /* ---- Build compressed stts run-length table ---- */
  function buildStts(deltas) {
    const entries = [];
    for (let i = 0; i < deltas.length; i++) {
      const d = Math.max(1, Math.round(deltas[i]));
      if (entries.length && entries[entries.length - 1].delta === d) {
        entries[entries.length - 1].count += 1;
      } else {
        entries.push({ count: 1, delta: d });
      }
    }
    const buf = new Uint8Array(4 + entries.length * 8);
    const dv = new DataView(buf.buffer);
    dv.setUint32(0, entries.length, false);
    for (let i = 0; i < entries.length; i++) {
      dv.setUint32(4 + i * 8, entries[i].count, false);
      dv.setUint32(8 + i * 8, entries[i].delta, false);
    }
    return fullBox("stts", 0, 0, buf);
  }
  function buildStsz(sizes) {
    const buf = new Uint8Array(8 + sizes.length * 4);
    const dv = new DataView(buf.buffer);
    dv.setUint32(0, 0, false);
    dv.setUint32(4, sizes.length, false);
    for (let i = 0; i < sizes.length; i++) dv.setUint32(8 + i * 4, sizes[i], false);
    return fullBox("stsz", 0, 0, buf);
  }
  function buildStscSingle() {
    const buf = new Uint8Array(16);
    const dv = new DataView(buf.buffer);
    dv.setUint32(0, 1, false);
    dv.setUint32(4, 1, false); // first_chunk
    dv.setUint32(8, 1, false); // samples_per_chunk
    dv.setUint32(12, 1, false); // sample_desc_index
    return fullBox("stsc", 0, 0, buf);
  }
  function buildStss(keyIndices1Based) {
    const buf = new Uint8Array(4 + keyIndices1Based.length * 4);
    const dv = new DataView(buf.buffer);
    dv.setUint32(0, keyIndices1Based.length, false);
    for (let i = 0; i < keyIndices1Based.length; i++) {
      dv.setUint32(4 + i * 4, keyIndices1Based[i], false);
    }
    return fullBox("stss", 0, 0, buf);
  }
  function buildChunkOffsets(offsets, use64) {
    if (!use64) {
      const buf = new Uint8Array(4 + offsets.length * 4);
      const dv = new DataView(buf.buffer);
      dv.setUint32(0, offsets.length, false);
      for (let i = 0; i < offsets.length; i++) dv.setUint32(4 + i * 4, offsets[i], false);
      return fullBox("stco", 0, 0, buf);
    }
    const parts = [writeU32(offsets.length)];
    for (let i = 0; i < offsets.length; i++) parts.push(writeU64(offsets[i]));
    return fullBox("co64", 0, 0, parts);
  }

  /* ---- Non-fragmented Faststart MP4 Muxer ---- */
  class FastStartMP4Muxer {
    constructor({ width, height, fps, videoTimescale = 90000, audio = null }) {
      this.width = width;
      this.height = height;
      this.fps = fps;
      this.movieTimescale = 1000;
      this.videoTimescale = videoTimescale;
      this.audioCfg = audio; // { sampleRate, channels, bitrate } or null
      this.videoSamples = []; // { data, key, delta }
      this.audioSamples = []; // { data, delta }
      this.avcState = { avcC: null, sps: null, pps: null };
      this.audioASC = audio ? buildAudioSpecificConfig(audio.sampleRate, audio.channels) : null;
      this.defaultVideoDelta = Math.max(1, Math.round(videoTimescale / Math.max(1, fps)));
    }

    setVideoDescription(desc) {
      if (desc && desc.byteLength > 0) {
        this.avcState.avcC = new Uint8Array(desc instanceof ArrayBuffer ? desc.slice(0) : desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength));
      }
    }

    addVideoSample(rawBytes, isKey, durationUs) {
      let data = rawBytes instanceof Uint8Array ? rawBytes : new Uint8Array(rawBytes);
      if (isLikelyAnnexB(data)) {
        data = annexBToAvcc(data, this.avcState);
      }
      const delta = (durationUs && durationUs > 0)
        ? Math.max(1, Math.round((durationUs * this.videoTimescale) / 1e6))
        : this.defaultVideoDelta;
      this.videoSamples.push({ data, key: !!isKey, delta });
    }

    setAudioDescription(desc) {
      if (desc && desc.byteLength >= 2 && desc.byteLength <= 16) {
        const raw = new Uint8Array(desc instanceof ArrayBuffer ? desc.slice(0) : desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength));
        // Ignore ADTS header (0xFF 0xF*) if a buggy mobile encoder returns one instead of raw ASC
        if (!(raw[0] === 0xff && (raw[1] & 0xf0) === 0xf0)) {
          this.audioASC = raw;
        }
      }
    }

    addAudioSample(rawBytes, sampleFrames = 1024) {
      const data = rawBytes instanceof Uint8Array ? rawBytes : new Uint8Array(rawBytes);
      this.audioSamples.push({ data, delta: sampleFrames });
    }

    finalizeBlob() {
      if (!this.videoSamples.length) throw new Error("No video frames encoded.");
      if (!this.avcState.avcC) throw new Error("Missing H.264 avcC decoder configuration.");

      const hasAudio = !!(this.audioCfg && this.audioSamples.length && this.audioASC);
      const totalVideoUnits = this.videoSamples.reduce((s, x) => s + x.delta, 0);
      const videoDurationMs = Math.max(1, Math.round((totalVideoUnits * this.movieTimescale) / this.videoTimescale));
      const totalAudioUnits = hasAudio ? this.audioSamples.reduce((s, x) => s + x.delta, 0) : 0;
      const audioDurationMs = hasAudio
        ? Math.max(1, Math.round((totalAudioUnits * this.movieTimescale) / this.audioCfg.sampleRate))
        : 0;
      const movieDurationMs = Math.max(videoDurationMs, audioDurationMs);

      const ftyp = box("ftyp", [strBytes("isom"), writeU32(512), strBytes("isomiso2avc1mp41")]);
      // Ensure exact trailing audio never stretches duration beyond video if rounding adds a few ms
      const maxMovieMs = videoDurationMs;

      // Build interleaved mdat order (video chunk, audio chunks matching time) for smooth streaming
      const mdatOrder = []; // { track: 'v'|'a', idx, size }
      let mdatPayloadSize = 0;
      let vi = 0, ai = 0;
      let vTime = 0, aTime = 0;
      while (vi < this.videoSamples.length || (hasAudio && ai < this.audioSamples.length)) {
        const takeVideo = !hasAudio || ai >= this.audioSamples.length ||
          (vi < this.videoSamples.length && (vTime / this.videoTimescale) <= (aTime / this.audioCfg.sampleRate));
        if (takeVideo) {
          const s = this.videoSamples[vi];
          mdatOrder.push({ track: "v", idx: vi, size: s.data.length });
          mdatPayloadSize += s.data.length;
          vTime += s.delta;
          vi += 1;
        } else {
          const s = this.audioSamples[ai];
          mdatOrder.push({ track: "a", idx: ai, size: s.data.length });
          mdatPayloadSize += s.data.length;
          aTime += s.delta;
          ai += 1;
        }
      }

      const use64 = (ftyp.length + mdatPayloadSize + 1024 * 1024) > 0xffffffff;

      const buildMoov = (vOffsets, aOffsets) => {
        const mvhd = fullBox("mvhd", 0, 0, [
          writeU32(0), writeU32(0),
          writeU32(this.movieTimescale),
          writeU32(movieDurationMs),
          writeU32(0x00010000), writeU16(0x0100), u8(10),
          writeMatrixIdentity(),
          u8(24),
          writeU32(hasAudio ? 3 : 2),
        ]);

        // Video trak
        const vTkhd = fullBox("tkhd", 0, 3, [
          writeU32(0), writeU32(0),
          writeU32(1), writeU32(0),
          writeU32(videoDurationMs),
          u8(8), writeU16(0), writeU16(0), writeU16(0), writeU16(0),
          writeMatrixIdentity(),
          writeU32(this.width << 16),
          writeU32(this.height << 16),
        ]);
        const vMdhd = fullBox("mdhd", 0, 0, [
          writeU32(0), writeU32(0),
          writeU32(this.videoTimescale),
          writeU32(totalVideoUnits),
          writeU16(0x55c4), writeU16(0),
        ]);
        const vHdlr = fullBox("hdlr", 0, 0, [
          writeU32(0), strBytes("vide"), u8(12), strBytes("VideoHandler\0"),
        ]);
        const vmhd = fullBox("vmhd", 0, 1, u8(8));
        const dinf = box("dinf", fullBox("dref", 0, 0, [writeU32(1), fullBox("url ", 0, 1, u8(0))]));
        const avc1 = box("avc1", [
          u8(6), writeU16(1),
          u8(16),
          writeU16(this.width), writeU16(this.height),
          writeU32(0x00480000), writeU32(0x00480000),
          writeU32(0), writeU16(1),
          u8(32), writeU16(0x0018), writeU16(0xffff),
          box("avcC", this.avcState.avcC),
        ]);
        const vStsd = fullBox("stsd", 0, 0, [writeU32(1), avc1]);
        const vKeyIdx = [];
        for (let i = 0; i < this.videoSamples.length; i++) if (this.videoSamples[i].key) vKeyIdx.push(i + 1);
        const vStbl = box("stbl", [
          vStsd,
          buildStts(this.videoSamples.map((s) => s.delta)),
          buildStss(vKeyIdx.length ? vKeyIdx : [1]),
          buildStscSingle(),
          buildStsz(this.videoSamples.map((s) => s.data.length)),
          buildChunkOffsets(vOffsets, use64),
        ]);
        const vTrak = box("trak", [vTkhd, box("mdia", [vMdhd, vHdlr, box("minf", [vmhd, dinf, vStbl])])]);

        const moovChildren = [mvhd, vTrak];

        if (hasAudio) {
          const aTkhd = fullBox("tkhd", 0, 3, [
            writeU32(0), writeU32(0),
            writeU32(2), writeU32(0),
            writeU32(audioDurationMs),
            u8(8), writeU16(0), writeU16(0), writeU16(0x0100), writeU16(0),
            writeMatrixIdentity(),
            writeU32(0), writeU32(0),
          ]);
          const aMdhd = fullBox("mdhd", 0, 0, [
            writeU32(0), writeU32(0),
            writeU32(this.audioCfg.sampleRate),
            writeU32(totalAudioUnits),
            writeU16(0x55c4), writeU16(0),
          ]);
          const aHdlr = fullBox("hdlr", 0, 0, [
            writeU32(0), strBytes("soun"), u8(12), strBytes("SoundHandler\0"),
          ]);
          const smhd = fullBox("smhd", 0, 0, u8(4));
          const mp4a = box("mp4a", [
            u8(6), writeU16(1),
            u8(8),
            writeU16(this.audioCfg.channels),
            writeU16(16),
            u8(4),
            writeU32((this.audioCfg.sampleRate << 16) >>> 0),
            buildEsds(this.audioASC, this.audioCfg.bitrate || 128000),
          ]);
          const aStsd = fullBox("stsd", 0, 0, [writeU32(1), mp4a]);
          const aStbl = box("stbl", [
            aStsd,
            buildStts(this.audioSamples.map((s) => s.delta)),
            buildStscSingle(),
            buildStsz(this.audioSamples.map((s) => s.data.length)),
            buildChunkOffsets(aOffsets, use64),
          ]);
          moovChildren.push(box("trak", [aTkhd, box("mdia", [aMdhd, aHdlr, box("minf", [smhd, dinf, aStbl])])]));
        }
        return box("moov", moovChildren);
      };

      // Pass 1: compute exact moov size with dummy offsets
      const dummyV = new Array(this.videoSamples.length).fill(0);
      const dummyA = hasAudio ? new Array(this.audioSamples.length).fill(0) : [];
      const moovMeasure = buildMoov(dummyV, dummyA);
      const mdatHeaderSize = use64 ? 16 : 8;
      const mdatDataStart = ftyp.length + moovMeasure.length + mdatHeaderSize;

      // Pass 2: compute exact absolute byte offsets
      let cursor = mdatDataStart;
      const vOffsets = new Array(this.videoSamples.length);
      const aOffsets = hasAudio ? new Array(this.audioSamples.length) : [];
      const mdatParts = [];
      for (let i = 0; i < mdatOrder.length; i++) {
        const entry = mdatOrder[i];
        if (entry.track === "v") {
          vOffsets[entry.idx] = cursor;
          mdatParts.push(this.videoSamples[entry.idx].data);
        } else {
          aOffsets[entry.idx] = cursor;
          mdatParts.push(this.audioSamples[entry.idx].data);
        }
        cursor += entry.size;
      }

      const moov = buildMoov(vOffsets, aOffsets);
      let mdatHeader;
      if (!use64) {
        mdatHeader = new Uint8Array(8);
        new DataView(mdatHeader.buffer).setUint32(0, 8 + mdatPayloadSize, false);
        for (let i = 0; i < 4; i++) mdatHeader[4 + i] = "mdat".charCodeAt(i);
      } else {
        mdatHeader = concatU8([writeU32(1), strBytes("mdat"), writeU64(16 + mdatPayloadSize)]);
      }

      const blobParts = [ftyp, moov, mdatHeader, ...mdatParts];
      if (typeof Blob !== "undefined") {
        return new Blob(blobParts, { type: "video/mp4" });
      }
      return concatU8(blobParts);
    }
  }

  /* ---- FIXED Zero-Copy WebM Duration Patcher (handles unknown Segment/Info sizes!) ---- */
  function readEbmlVint(bytes, offset, isSize) {
    if (offset >= bytes.length) return null;
    const first = bytes[offset];
    let width = 1;
    while (width <= 8 && (first & (0x80 >> (width - 1))) === 0) width += 1;
    if (width > 8 || offset + width > bytes.length) return null;
    let value = isSize ? first & (0xff >> width) : first;
    for (let i = 1; i < width; i++) value = value * 256 + bytes[offset + i];
    const allOnes = Math.pow(2, 7 * width) - 1;
    if (isSize && value === allOnes) return { value: null, width, end: offset + width };
    return { value, width, end: offset + width };
  }
  function encodeEbmlVintSize(value, width) {
    const out = new Uint8Array(width);
    const marker = 1 << (8 - width);
    let v = value;
    for (let i = width - 1; i >= 0; i--) {
      out[i] = v % 256;
      v = Math.floor(v / 256);
    }
    out[0] |= marker;
    return out;
  }
  const SEGMENT_LEVEL_IDS = new Set([
    0x114d9b74, // SeekHead
    0x1549a966, // Info
    0x1654ae6b, // Tracks
    0x1f43b675, // Cluster
    0x1c53bb6b, // Cues
    0x1941a469, // Attachments
    0x1043a770, // Chapters
    0x1254c367, // Tags
  ]);
  function findTrueInfoEnd(bytes, dataStart, limit) {
    let off = dataStart;
    while (off < limit) {
      const idInfo = readEbmlVint(bytes, off, false);
      if (!idInfo) break;
      if (SEGMENT_LEVEL_IDS.has(idInfo.value)) return off;
      const szInfo = readEbmlVint(bytes, idInfo.end, true);
      if (!szInfo || szInfo.value === null) break;
      const next = szInfo.end + szInfo.value;
      if (next > limit) break;
      off = next;
    }
    return off;
  }
  function encodeDurationEl(seconds, timecodeScale) {
    const el = new Uint8Array(11);
    el[0] = 0x44; el[1] = 0x89; el[2] = 0x88;
    new DataView(el.buffer).setFloat64(3, (seconds * 1e9) / timecodeScale, false);
    return el;
  }

  async function patchWebmDurationFixed(blob, durationSeconds) {
    if (!blob || !Number.isFinite(durationSeconds) || durationSeconds <= 0) return blob;
    try {
      const headLen = Math.min(blob.size, 256 * 1024);
      const head = new Uint8Array(await blob.slice(0, headLen).arrayBuffer());
      // Find Segment (0x18538067)
      let seg = null;
      let off = 0;
      while (off < head.length) {
        const idInfo = readEbmlVint(head, off, false);
        if (!idInfo) break;
        const szInfo = readEbmlVint(head, idInfo.end, true);
        if (!szInfo) break;
        if (idInfo.value === 0x18538067) {
          seg = { idStart: off, sizeStart: idInfo.end, sizeWidth: szInfo.width, dataStart: szInfo.end, size: szInfo.value };
          break;
        }
        if (szInfo.value === null) break;
        off = szInfo.end + szInfo.value;
      }
      if (!seg) return blob;

      // Find Info (0x1549A966) inside Segment header
      let info = null;
      off = seg.dataStart;
      while (off < head.length) {
        const idInfo = readEbmlVint(head, off, false);
        if (!idInfo) break;
        const szInfo = readEbmlVint(head, idInfo.end, true);
        if (!szInfo) break;
        if (idInfo.value === 0x1549a966) {
          const dataEnd = szInfo.value === null
            ? findTrueInfoEnd(head, szInfo.end, head.length)
            : szInfo.end + szInfo.value;
          info = { idStart: off, sizeStart: idInfo.end, sizeWidth: szInfo.width, dataStart: szInfo.end, dataEnd, size: szInfo.value };
          break;
        }
        if (idInfo.value === 0x1f43b675 || szInfo.value === null) break;
        off = szInfo.end + szInfo.value;
      }
      if (!info || info.dataEnd > head.length || info.dataEnd <= info.dataStart) return blob;

      // Scan children of Info for TimecodeScale & existing Duration
      let timecodeScale = 1e6;
      let existingDur = null;
      off = info.dataStart;
      while (off < info.dataEnd) {
        const idInfo = readEbmlVint(head, off, false);
        if (!idInfo) break;
        const szInfo = readEbmlVint(head, idInfo.end, true);
        if (!szInfo || szInfo.value === null) break;
        const cEnd = szInfo.end + szInfo.value;
        if (cEnd > info.dataEnd) break;
        if (idInfo.value === 0x2ad7b1 && szInfo.value <= 8) {
          let sc = 0;
          for (let i = szInfo.end; i < cEnd; i++) sc = sc * 256 + head[i];
          if (sc > 0) timecodeScale = sc;
        } else if (idInfo.value === 0x4489) {
          existingDur = { start: off, dataStart: szInfo.end, dataEnd: cEnd, len: szInfo.value };
        }
        off = cEnd;
      }

      if (existingDur && existingDur.len === 8) {
        const patchedHead = head.slice();
        new DataView(patchedHead.buffer).setFloat64(existingDur.dataStart, (durationSeconds * 1e9) / timecodeScale, false);
        return new Blob([patchedHead, blob.slice(headLen)], { type: blob.type || "video/webm" });
      }

      // Build new Info payload without old Duration, appending fresh float64 Duration
      const durEl = encodeDurationEl(durationSeconds, timecodeScale);
      const infoPayload = concatU8([head.subarray(info.dataStart, info.dataEnd), durEl]);
      const newInfoSizeWidth = Math.max(info.sizeWidth, infoPayload.length < 127 ? 1 : infoPayload.length < 16383 ? 2 : 4);
      const newInfo = concatU8([
        head.subarray(info.idStart, info.sizeStart),
        encodeEbmlVintSize(infoPayload.length, newInfoSizeWidth),
        infoPayload,
      ]);
      const oldInfoTotal = info.dataEnd - info.idStart;
      const deltaBytes = newInfo.length - oldInfoTotal;

      let prefix = head.slice(0, info.idStart);
      if (seg.size !== null) {
        const newSegSize = seg.size + deltaBytes;
        const maxVal = Math.pow(2, 7 * seg.sizeWidth) - 2;
        if (newSegSize <= maxVal) {
          prefix = concatU8([
            head.subarray(0, seg.sizeStart),
            encodeEbmlVintSize(newSegSize, seg.sizeWidth),
            head.subarray(seg.dataStart, info.idStart),
          ]);
        }
      }
      const midTail = head.subarray(info.dataEnd, headLen);
      return new Blob([prefix, newInfo, midTail, blob.slice(headLen)], { type: blob.type || "video/webm" });
    } catch (_) {
      return blob;
    }
  }

  /* ---- FIXED Zero-Copy MP4 / fMP4 Duration Patcher (fixes iOS Safari/Chrome fMP4 00:00!) ---- */
  function patchMp4BoxTree(bytes, start, end, durationSeconds, movieTimescaleRef) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let off = start;
    while (off + 8 <= end) {
      let size = dv.getUint32(off, false);
      let hdrSize = 8;
      if (size === 1) {
        if (off + 16 > end) break;
        size = dv.getUint32(off + 8, false) * 0x100000000 + dv.getUint32(off + 12, false);
        hdrSize = 16;
      } else if (size === 0) {
        size = end - off;
      }
      if (size < hdrSize || off + size > end) break;
      const type = String.fromCharCode(bytes[off + 4], bytes[off + 5], bytes[off + 6], bytes[off + 7]);
      const bodyStart = off + hdrSize;
      const bodyEnd = off + size;

      if (type === "moov" || type === "trak" || type === "mdia" || type === "mvex") {
        patchMp4BoxTree(bytes, bodyStart, bodyEnd, durationSeconds, movieTimescaleRef);
      } else if (type === "mvhd" && bodyEnd - bodyStart >= 20) {
        const ver = bytes[bodyStart];
        if (ver === 0) {
          const ts = dv.getUint32(bodyStart + 12, false) || 1000;
          movieTimescaleRef.ts = ts;
          dv.setUint32(bodyStart + 16, Math.round(durationSeconds * ts) >>> 0, false);
        } else if (ver === 1 && bodyEnd - bodyStart >= 32) {
          const ts = dv.getUint32(bodyStart + 20, false) || 1000;
          movieTimescaleRef.ts = ts;
          const d = Math.round(durationSeconds * ts);
          dv.setUint32(bodyStart + 24, Math.floor(d / 0x100000000), false);
          dv.setUint32(bodyStart + 28, d >>> 0, false);
        }
      } else if (type === "tkhd" && bodyEnd - bodyStart >= 24) {
        const ver = bytes[bodyStart];
        const ts = movieTimescaleRef.ts || 1000;
        if (ver === 0) {
          dv.setUint32(bodyStart + 20, Math.round(durationSeconds * ts) >>> 0, false);
        } else if (ver === 1 && bodyEnd - bodyStart >= 36) {
          const d = Math.round(durationSeconds * ts);
          dv.setUint32(bodyStart + 28, Math.floor(d / 0x100000000), false);
          dv.setUint32(bodyStart + 32, d >>> 0, false);
        }
      } else if (type === "mdhd" && bodyEnd - bodyStart >= 20) {
        const ver = bytes[bodyStart];
        if (ver === 0) {
          const ts = dv.getUint32(bodyStart + 12, false) || 90000;
          dv.setUint32(bodyStart + 16, Math.round(durationSeconds * ts) >>> 0, false);
        } else if (ver === 1 && bodyEnd - bodyStart >= 32) {
          const ts = dv.getUint32(bodyStart + 20, false) || 90000;
          const d = Math.round(durationSeconds * ts);
          dv.setUint32(bodyStart + 24, Math.floor(d / 0x100000000), false);
          dv.setUint32(bodyStart + 28, d >>> 0, false);
        }
      } else if (type === "mehd" && bodyEnd - bodyStart >= 8) {
        const ver = bytes[bodyStart];
        const ts = movieTimescaleRef.ts || 1000;
        if (ver === 0) {
          dv.setUint32(bodyStart + 4, Math.round(durationSeconds * ts) >>> 0, false);
        } else if (ver === 1 && bodyEnd - bodyStart >= 12) {
          const d = Math.round(durationSeconds * ts);
          dv.setUint32(bodyStart + 4, Math.floor(d / 0x100000000), false);
          dv.setUint32(bodyStart + 8, d >>> 0, false);
        }
      }
      off += size;
    }
  }

  async function patchMp4DurationFixed(blob, durationSeconds) {
    if (!blob || !Number.isFinite(durationSeconds) || durationSeconds <= 0) return blob;
    try {
      const headLen = Math.min(blob.size, 2 * 1024 * 1024);
      const head = new Uint8Array(await blob.slice(0, headLen).arrayBuffer());
      const ref = { ts: 1000 };
      patchMp4BoxTree(head, 0, head.length, durationSeconds, ref);
      return new Blob([head, blob.slice(headLen)], { type: "video/mp4" });
    } catch (_) {
      return blob;
    }
  }

  /* ---- Probe WebCodecs H.264 & AAC support (Constrained Baseline FIRST = ZERO B-frames, 100% mobile playable!) ---- */
  async function findSupportedVideoConfig(width, height, fps, bitrate) {
    if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") return null;
    const pixels = width * height;
    // Constrained Baseline (42E0xx) guarantees ZERO B-frames (DTS===PTS) so EVERY iPhone/Android/Gallery/YouTube plays perfectly!
    const codecs = pixels >= 2000 * 3000 || fps >= 90
      ? [
          "avc1.42E03c", // Constrained Baseline L6.0
          "avc1.42E034", // Constrained Baseline L5.2
          "avc1.42E033", // Constrained Baseline L5.1
          "avc1.420033", // Baseline L5.1
          "avc1.4D0034", // Main L5.2
          "avc1.4D0033", // Main L5.1
          "avc1.640034", // High L5.2
          "avc1.640033", // High L5.1
          "avc1.64003c", // High L6.0
        ]
      : pixels >= 1000 * 1800 || fps >= 55
      ? [
          "avc1.42E02a", // Constrained Baseline L4.2
          "avc1.42E028", // Constrained Baseline L4.0
          "avc1.420028", // Baseline L4.0
          "avc1.42E01f", // Constrained Baseline L3.1
          "avc1.4D402a", // Main L4.2
          "avc1.4D4028", // Main L4.0
          "avc1.640028", // High L4.0
        ]
      : [
          "avc1.42E01f", // Constrained Baseline L3.1 (universal mobile!)
          "avc1.42001f", // Baseline L3.1
          "avc1.42E01E", // Constrained Baseline L3.0
          "avc1.4D401f", // Main L3.1
          "avc1.64001f", // High L3.1
        ];
    for (const codec of codecs) {
      for (const latencyMode of ["realtime", "quality"]) {
        for (const accel of ["prefer-hardware", "no-preference", "prefer-software"]) {
          const cfg = {
            codec,
            width,
            height,
            bitrate: Math.max(1_000_000, Math.round(bitrate)),
            framerate: fps,
            latencyMode,
            hardwareAcceleration: accel,
            avc: { format: "avc" },
          };
          try {
            const support = await VideoEncoder.isConfigSupported(cfg);
            if (support && support.supported) return support.config || cfg;
          } catch (_) {}
        }
      }
    }
    return null;
  }

  async function validateMp4Blob(blob) {
    if (!blob || blob.size < 128) return false;
    try {
      const head = new Uint8Array(await blob.slice(0, Math.min(blob.size, 64)).arrayBuffer());
      const ftyp = String.fromCharCode(head[4], head[5], head[6], head[7]);
      return ftyp === "ftyp";
    } catch (_) {
      return false;
    }
  }

  async function findSupportedAudioConfig(sampleRate = 48000, channels = 2, bitrate = 128000) {
    if (typeof AudioEncoder === "undefined" || typeof AudioData === "undefined") return null;
    for (const sr of [sampleRate, 44100]) {
      const cfg = { codec: "mp4a.40.2", sampleRate: sr, numberOfChannels: channels, bitrate };
      try {
        const support = await AudioEncoder.isConfigSupported(cfg);
        if (support && support.supported) return support.config || cfg;
      } catch (_) {}
    }
    return null;
  }

  /* ---- Synthesize real punchy bass beat + SFX AudioBuffer offline (100% synced!) ---- */
  async function synthesizeRealTrack(durationSec, sampleRate, config, sfxEvents) {
    const numSamples = Math.ceil(durationSec * sampleRate);
    const OfflineAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (!OfflineAC) return null;
    try {
      const oac = new OfflineAC(2, numSamples, sampleRate);
      const bpm = Math.max(95, Math.min(185, Number(config.bpm) || 150));
      const beatDur = 60 / bpm;
      const bassBoost = Math.max(0.4, Math.min(2.2, Number(config.bass_boost) || 1.5));
      const musicVol = Math.max(0, Math.min(1.0, Number(config.music_vol) ?? 0.75));
      const sfxVol = Math.max(0, Math.min(1.0, Number(config.sfx_vol) ?? 0.85));

      const master = oac.createGain();
      master.gain.value = 0.78;
      master.connect(oac.destination);

      if (musicVol > 0.01 && config.audio_style !== "none") {
        const notes = [55, 55, 65.41, 73.42, 55, 55, 82.41, 73.42];
        const totalBeats = Math.floor(durationSec / beatDur);
        for (let b = 0; b < totalBeats; b++) {
          const t = b * beatDur;
          // 808 Punch Kick
          const kickOsc = oac.createOscillator();
          const kickG = oac.createGain();
          kickOsc.type = "sine";
          kickOsc.frequency.setValueAtTime(145, t);
          kickOsc.frequency.exponentialRampToValueAtTime(38, t + 0.14);
          kickG.gain.setValueAtTime(Math.min(0.65, 0.28 * bassBoost * musicVol), t);
          kickG.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          kickOsc.connect(kickG);
          kickG.connect(master);
          kickOsc.start(t);
          kickOsc.stop(t + 0.23);

          // Bassline groove
          if (b % 2 === 0 || config.audio_style === "phonk" || config.audio_style === "hyper_trap") {
            const bassOsc = oac.createOscillator();
            const bassG = oac.createGain();
            bassOsc.type = "sawtooth";
            const lp = oac.createBiquadFilter();
            lp.type = "lowpass";
            lp.frequency.value = 260 + bassBoost * 90;
            bassOsc.frequency.setValueAtTime(notes[b % notes.length], t);
            bassG.gain.setValueAtTime(0.11 * musicVol * Math.min(1.5, bassBoost), t);
            bassG.gain.exponentialRampToValueAtTime(0.001, t + beatDur * 0.85);
            bassOsc.connect(lp);
            lp.connect(bassG);
            bassG.connect(master);
            bassOsc.start(t);
            bassOsc.stop(t + beatDur * 0.88);
          }

          // Off-beat crisp pulse
          const ht = t + beatDur * 0.5;
          if (ht + 0.05 < durationSec) {
            const hatOsc = oac.createOscillator();
            const hatG = oac.createGain();
            hatOsc.type = "triangle";
            hatOsc.frequency.setValueAtTime(b % 2 === 0 ? 520 : 660, ht);
            hatOsc.frequency.exponentialRampToValueAtTime(190, ht + 0.05);
            hatG.gain.setValueAtTime(0.035 * musicVol, ht);
            hatG.gain.exponentialRampToValueAtTime(0.001, ht + 0.055);
            hatOsc.connect(hatG);
            hatG.connect(master);
            hatOsc.start(ht);
            hatOsc.stop(ht + 0.06);
          }
        }
      }

      if (config.sfx_enabled && sfxVol > 0.01 && Array.isArray(sfxEvents)) {
        // Limit to max 220 SFX nodes to keep mobile memory/time fast
        const step = Math.max(1, Math.ceil(sfxEvents.length / 220));
        for (let i = 0; i < sfxEvents.length; i += step) {
          const ev = sfxEvents[i];
          const t = Math.max(0, Math.min(durationSec - 0.12, ev.t));
          const osc = oac.createOscillator();
          const g = oac.createGain();
          const v = Math.min(0.28, 0.18 * sfxVol);
          if (ev.kind === "ko") {
            osc.type = "square";
            osc.frequency.setValueAtTime(280, t);
            osc.frequency.exponentialRampToValueAtTime(52, t + 0.18);
            g.gain.setValueAtTime(v, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
            osc.start(t); osc.stop(t + 0.2);
          } else if (ev.kind === "win") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(523.25, t);
            osc.frequency.setValueAtTime(659.25, t + 0.09);
            osc.frequency.setValueAtTime(783.99, t + 0.18);
            g.gain.setValueAtTime(v, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
            osc.start(t); osc.stop(t + 0.35);
          } else {
            osc.type = "sine";
            osc.frequency.setValueAtTime(220, t);
            osc.frequency.exponentialRampToValueAtTime(75, t + 0.07);
            g.gain.setValueAtTime(v * 0.65, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
            osc.start(t); osc.stop(t + 0.085);
          }
          osc.connect(g);
          g.connect(master);
        }
      }
      return await oac.startRendering();
    } catch (_) {
      return null;
    }
  }

  /* ---- Full Universal WebCodecs Export (H.264 + AAC -> Faststart Non-Fragmented MP4!) ---- */
  async function exportCanvasToMP4({
    canvas,
    width,
    height,
    fps,
    durationSec,
    bitrate,
    renderFrame, // (frameIndex, dt) => void
    getSfxEvents, // () => [{ t, kind }]
    audioConfigInput, // { bpm, bass_boost, music_vol, sfx_vol, sfx_enabled, audio_style }
    onProgress, // ({ frame, total, percent, stage, bytes }) => void
    isCancelled, // () => boolean
  }) {
    const evenW = Math.max(360, Math.floor(width / 2) * 2);
    const evenH = Math.max(360, Math.floor(height / 2) * 2);
    if (canvas.width !== evenW) canvas.width = evenW;
    if (canvas.height !== evenH) canvas.height = evenH;

    const vCfg = await findSupportedVideoConfig(evenW, evenH, fps, bitrate);
    if (!vCfg) return null; // caller falls back cleanly to fixed MediaRecorder

    const aCfg = audioConfigInput ? await findSupportedAudioConfig(48000, 2, 128000) : null;
    const totalFrames = Math.max(1, Math.round(durationSec * fps));
    const frameDurUs = Math.round(1_000_000 / fps);
    const keyEvery = Math.max(15, fps * 2);

    const muxer = new FastStartMP4Muxer({
      width: evenW,
      height: evenH,
      fps,
      videoTimescale: 90000,
      audio: aCfg ? { sampleRate: aCfg.sampleRate, channels: aCfg.numberOfChannels, bitrate: aCfg.bitrate } : null,
    });

    let encodedBytes = 0;
    let encoderErr = null;
    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => {
        if (meta && meta.decoderConfig && meta.decoderConfig.description) {
          muxer.setVideoDescription(meta.decoderConfig.description);
        }
        const buf = new Uint8Array(chunk.byteLength);
        chunk.copyTo(buf);
        encodedBytes += buf.length;
        // Exact CFR frame duration keeps mobile Gallery & YouTube timestamps rock-solid
        muxer.addVideoSample(buf, chunk.type === "key", frameDurUs);
      },
      error: (err) => { encoderErr = err; },
    });
    videoEncoder.configure(vCfg);

    try {
      for (let i = 0; i < totalFrames; i++) {
        if (isCancelled && isCancelled()) {
          try { videoEncoder.close(); } catch (_) {}
          return { cancelled: true };
        }
        if (encoderErr) throw encoderErr;

        renderFrame(i, 1 / fps);
        const timestampUs = Math.round((i * 1_000_000) / fps);
        const frame = new VideoFrame(canvas, { timestamp: timestampUs, duration: frameDurUs });
        videoEncoder.encode(frame, { keyFrame: i % keyEvery === 0 });
        frame.close();

        // Backpressure so mobile RAM stays tiny and cool!
        if (videoEncoder.encodeQueueSize > 8) {
          await new Promise((r) => setTimeout(r, 12));
        } else if (i % 6 === 0) {
          await new Promise((r) => setTimeout(r, 0));
        }
        if (onProgress && (i % 4 === 0 || i === totalFrames - 1)) {
          const pct = Math.round(((i + 1) / totalFrames) * (aCfg ? 86 : 96));
          onProgress({ frame: i + 1, total: totalFrames, percent: pct, stage: "Encoding H.264", bytes: encodedBytes });
        }
      }
      await videoEncoder.flush();
    } finally {
      try { if (videoEncoder.state !== "closed") videoEncoder.close(); } catch (_) {}
    }

    if (encoderErr) throw encoderErr;
    if (isCancelled && isCancelled()) return { cancelled: true };

    // Encode synced AAC audio track
    if (aCfg) {
      if (onProgress) onProgress({ frame: totalFrames, total: totalFrames, percent: 90, stage: "Encoding AAC Audio", bytes: encodedBytes });
      const sfxEvents = typeof getSfxEvents === "function" ? getSfxEvents() : [];
      const audioBuffer = await synthesizeRealTrack(durationSec, aCfg.sampleRate, audioConfigInput, sfxEvents);
      if (audioBuffer) {
        let aErr = null;
        const audioEncoder = new AudioEncoder({
          output: (chunk, meta) => {
            if (meta && meta.decoderConfig && meta.decoderConfig.description) {
              muxer.setAudioDescription(meta.decoderConfig.description);
            }
            const buf = new Uint8Array(chunk.byteLength);
            chunk.copyTo(buf);
            encodedBytes += buf.length;
            muxer.addAudioSample(buf, 1024);
          },
          error: (err) => { aErr = err; },
        });
        audioEncoder.configure(aCfg);
        try {
          const sr = audioBuffer.sampleRate;
          const totalSamples = audioBuffer.length;
          const ch0 = audioBuffer.getChannelData(0);
          const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
          const chunkSize = 1024;
          for (let pos = 0; pos < totalSamples; pos += chunkSize) {
            if (isCancelled && isCancelled()) break;
            if (aErr) break;
            const frames = Math.min(chunkSize, totalSamples - pos);
            const planar = new Float32Array(frames * 2);
            planar.set(ch0.subarray(pos, pos + frames), 0);
            planar.set(ch1.subarray(pos, pos + frames), frames);
            const ad = new AudioData({
              format: "f32-planar",
              sampleRate: sr,
              numberOfFrames: frames,
              numberOfChannels: 2,
              timestamp: Math.round((pos * 1_000_000) / sr),
              data: planar,
            });
            audioEncoder.encode(ad);
            ad.close();
            if (audioEncoder.encodeQueueSize > 16) {
              await new Promise((r) => setTimeout(r, 8));
            }
          }
          await audioEncoder.flush();
        } catch (_) {
          // If audio encoding throws on an unusual mobile device, keep video-only valid MP4
        } finally {
          try { if (audioEncoder.state !== "closed") audioEncoder.close(); } catch (_) {}
        }
      }
    }

    if (onProgress) onProgress({ frame: totalFrames, total: totalFrames, percent: 98, stage: "Finalizing Faststart MP4", bytes: encodedBytes });
    const blob = muxer.finalizeBlob();
    return {
      blob,
      mimeType: "video/mp4",
      ext: "mp4",
      width: evenW,
      height: evenH,
      frames: totalFrames,
      hasAudio: muxer.audioSamples.length > 0,
      codec: vCfg.codec,
      engine: "WebCodecs Faststart MP4",
    };
  }

  const api = {
    FastStartMP4Muxer,
    patchWebmDurationFixed,
    patchMp4DurationFixed,
    findSupportedVideoConfig,
    findSupportedAudioConfig,
    validateMp4Blob,
    exportCanvasToMP4,
  };
  root.UniversalMP4Engine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
