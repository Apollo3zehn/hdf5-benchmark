import * as hdf5 from "jsfive";
import fs from "node:fs";

// Dataset: 1D, int64 (little endian), 1'000'000 elements with random values
// in [0, 2^63), chunked using a B-tree V1 chunk index (10 chunks of 100'000
// elements), shuffle + gzip (deflate) filters.
export const name = "chunked_btree1_shuffle_deflate_1d";
export const file = "../data/data/chunked_btree1_shuffle_deflate_1d.h5";
export const rounds = 20;
export const warmupRounds = 2;

let _dataset = null;

// Runs (untimed) before every round. Mirrors the pyfive benchmark of the
// same name, where opening the file and getting the dataset handle is part
// of the setup as well.
export function setup() {
  const buf = fs.readFileSync(file);
  const buffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const h5file = new hdf5.File(buffer, name);
  _dataset = h5file.get("dataset");
}

// Timed operation: read all chunks of the dataset including shuffle +
// deflate decompression (gzip via pako).
export function run() {
  return _dataset.value;
}

export function assert(result) {
  // Note: jsfive returns int64 values as ECMAScript numbers, so values
  // larger than 2^53 are implicitly rounded to the nearest float64. The
  // first value therefore compares equal to the float64-rounded literal
  // below (the pyfive benchmark compares the exact integer).
  if (result[0] !== 601088376405717203) {
    throw new Error(`expected result[0] == 601088376405717203, got ${result[0]}`);
  }
  if (result.length !== 1000000) {
    throw new Error(`expected 1'000'000 elements, got ${result.length}`);
  }
}
