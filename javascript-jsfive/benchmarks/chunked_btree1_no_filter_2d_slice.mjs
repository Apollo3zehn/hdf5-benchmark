// jsfive does not support partial reads (hyperslab selection): it always
// materializes the entire dataset when `value` is accessed and slicing the
// resulting array is plain JavaScript array slicing. This benchmark would
// therefore not measure an HDF5 partial read like the corresponding
// pyfive/jHDF/PureHDF/HDF5 benchmarks do (pyfive's `_dataset[0, 100:200]`
// reads only the single required chunk).
//
// javascript-jsfive: SKIPPED until jsfive supports chunked partial reads.
//
// To enable: implement setup/run/assert below and remove the
// `supported = false` export.
//
// (file: ../data/data/chunked_btree1_no_filter_2d.h5, selection:
//   const row = result[0]; // row[100..200] == 100..200 in flat indexing:
//   result.slice(100, 200))

export const name = "chunked_btree1_no_filter_2d_slice";
export const supported = false;
export const reason = "jsfive always materializes the full dataset; partial reads (slicing) are not supported";
