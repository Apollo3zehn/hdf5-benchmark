// jsfive is based on an early pyfive version and, like current pyfive
// (see the corresponding commented-out pyfive benchmarks in
// python-pyfive/benchmarks/ as well as NCAS-CMS/pyfive#137), only supports
// datasets indexed with a B-tree V1 chunk index. This dataset uses the
// "extensible array" chunk index type, hit through its secondary blocks
// (HDF5 1.10+ data layout message version 4), which jsfive cannot read yet
// (it fails with "thing is not a function").
//
// javascript-jsfive: SKIPPED until jsfive supports the new chunk index
// types.
//
// To enable: implement setup/run/assert and remove `supported = false`.
// (file: ../data/data/chunked_new_chunk_indices_no_filter_2d.h5, dataset:
//   "chunked_extensible_array_secondary_blocks", expected flat-index
//   asserts: result[0 * 4 + 1] == 1, result[1 * 4 + 0] == 4)

export const name = "chunked_extensible_array_secondary_blocks_no_filter_2d";
export const supported = false;
export const reason = "jsfive does not yet support the 'extensible array' chunk index type (HDF5 1.10+ layout message)";
