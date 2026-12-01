import * as hdf5 from "jsfive";
import fs from "node:fs";

// Dataset: 1D, int64 (little endian), 1'000'000 elements (values 0..999'999),
// chunked using a B-tree V1 chunk index (10 chunks of 100'000 elements),
// no filters.
export const name = "chunked_btree1_no_filter_1d";
export const file = "../data/data/chunked_btree1_no_filter_1d.h5";
export const rounds = 30;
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

// Timed operation: read all chunks of the dataset (jsfive re-materializes
// the data on every access, just like pyfive's `_dataset[:]`).
export function run() {
  return _dataset.value;
}

export function assert(result) {
  if (result[1] !== 1) {
    throw new Error(`expected result[1] == 1, got ${result[1]}`);
  }
  if (result[result.length - 1] !== result.length - 1) {
    throw new Error(`expected result[${result.length - 1}] == ${result.length - 1}, got ${result[result.length - 1]}`);
  }
}
