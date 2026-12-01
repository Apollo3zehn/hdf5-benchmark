package org.java_jhdf;

import java.nio.file.Paths;
import java.util.concurrent.TimeUnit;

import org.openjdk.jmh.annotations.Benchmark;
import org.openjdk.jmh.annotations.BenchmarkMode;
import org.openjdk.jmh.annotations.Fork;
import org.openjdk.jmh.annotations.Measurement;
import org.openjdk.jmh.annotations.Mode;
import org.openjdk.jmh.annotations.OutputTimeUnit;
import org.openjdk.jmh.annotations.Scope;
import org.openjdk.jmh.annotations.Setup;
import org.openjdk.jmh.annotations.State;
import org.openjdk.jmh.annotations.TearDown;
import org.openjdk.jmh.annotations.Warmup;

import io.jhdf.HdfFile;
import io.jhdf.api.Dataset;

public class chunked_btree1_no_filter_2d_slice {

    @State(Scope.Thread)
    public static class MyState {
        public HdfFile HdfFile;
        public Dataset Dataset;

        @Setup()
        public void setup() {
            HdfFile = new HdfFile(Paths.get("../../data/data/chunked_btree1_no_filter_2d.h5"));
            Dataset = HdfFile.getDatasetByPath("/dataset");
        }
        
        @TearDown()
        public void tearDown() {
            HdfFile.close();
        }
    }

    @Warmup(iterations = 15, time = 500, timeUnit = TimeUnit.MILLISECONDS)
    @Measurement(iterations = 20, time = 500, timeUnit = TimeUnit.MILLISECONDS)
    @Benchmark
    @BenchmarkMode(Mode.SampleTime)
    @OutputTimeUnit(TimeUnit.MICROSECONDS)
    @Fork(2)
    public void run(MyState state) {
        // Read only the 1 x 100 slice (rows 0, cols 100-199) as a flat array,
        // matching the PureHDF and pyfive slice benchmarks which read just 100 elements
        long[] data = (long[])state.Dataset.getDataFlat(new long[]{0, 100}, new int[]{1, 100});

        if (data[0] != 100 || data[99] != 199)
            throw new RuntimeException("Invalid data");
    }

}
