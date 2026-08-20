package com.mythesis.atd.detector;

import ai.djl.ndarray.NDArray;
import ai.djl.ndarray.NDList;
import ai.djl.translate.Batchifier;
import ai.djl.translate.Translator;
import ai.djl.translate.TranslatorContext;

public class KerasNumericTranslator implements Translator<float[][], Float> {

  @Override
  public NDList processInput(TranslatorContext ctx, float[][] input) throws Exception {

    if (input.length != 2 || input[0].length != 30) { // expecting (2,30) input
      int len_1 = input.length;
      int len_2 = input.length > 0 ? input[0].length : 0;
      throw new IllegalArgumentException("Input shape must be (2,30) ! was: " + String.format("(%d,%d)", len_1, len_2));
    }

    // Creating 2D NDArray from input
    NDArray inNDArray = ctx.getNDManager().create(input);

    // Adding batch-dimension
    NDArray reshapedInNDArray = inNDArray.reshape(1, 2, 30); // == 1 batch of inputs of shape (2,30)

    return new NDList(reshapedInNDArray);
  }

  @Override
  public Float processOutput(TranslatorContext ctx, NDList listOut) throws Exception {
    // getting prediction output
    NDArray output = listOut.get(0);
    float[] result = output.toFloatArray();
    return result[0]; // just return the unwrapped first element for now.
  }

  @Override
  public Batchifier getBatchifier() {
    return null;
  }
}
