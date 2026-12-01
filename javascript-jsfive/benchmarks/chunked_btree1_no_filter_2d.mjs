import * as hdf5 from "jsfive";
import fs from "node:fs";

// Dataset: 2D (1000 x 10000), int64 (little endian), values 0..9'999'999,
// chunked using a B-tree V1 chunk index (1000 chunks of 100 x 100), no
// filters.
//
// Note: jsfive returns the data as a flat row-major array (nested shaped
// arrays are not produced by `value`), so the 2D indices of the pyfive
// benchmark are expressed as flat indices here:
//   result[i, j] -> value[i * 10000 + j]
export const name = "chunked_btree1_no_filter_2d";
export const file = "../data/data/chunked_btree1_no_filter_2d.h5";
export const rounds = 10;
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

// Timed operation: read all chunks of the dataset. This is by far the
// slowest jsfive benchmark (10M elements), so fewer rounds are used.
export function run() {
  return _dataset.value;
}

export function assert(result) {
  if (result[0 * 10000 + 1] !== 1) {
    throw new Error(`expected result[0, 1] == 1, got ${result[1]}`);
  }
  if (result[0 * 10000 + 100] !== 100) {
    throw new Error(`expected result[0, 100] == 100, got ${result[100]}`);
  }
  if (result[999 * 10000 + 9999] !== 999 * 10000 + 9999) {
    throw new Error(`expected result[999, 9999] == ${999 * 10000 + 9999}, got ${result[9999999]}`);
  }
}
