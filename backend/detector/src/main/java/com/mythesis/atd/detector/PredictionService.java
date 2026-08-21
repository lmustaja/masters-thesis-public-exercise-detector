package com.mythesis.atd.detector;

import java.io.IOException;
import java.nio.file.Paths;
import java.util.List;

import javax.naming.ConfigurationException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import ai.djl.ModelException;
import ai.djl.inference.Predictor;
import ai.djl.repository.zoo.Criteria;
import ai.djl.repository.zoo.ZooModel;
import ai.djl.translate.TranslateException;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;

@Service
public class PredictionService {

  private ZooModel<float[][], Float> model;
  private Predictor<float[][], Float> predictor; // this model's predictor

  @PostConstruct
  public void init() throws ModelException, IOException {
  }

  private PredictionService(@Value("${app.model-path}") String modelPath)
      throws ModelException, IOException, ConfigurationException {
    final String fullModelPath = modelPath;
    System.out.println("Loading model from fullModelPath: " + fullModelPath);
    try {

      Criteria<float[][], Float> criteria = Criteria.builder()
          .setTypes(float[][].class, Float.class)
          .optEngine("TensorFlow")
          .optModelPath(Paths.get(fullModelPath))
          .optTranslator(new KerasBatchTranslator())
          .build();
      this.model = criteria.loadModel();
      this.predictor = model.newPredictor(); // NON TREAD-SAFE ! create per request / or pool for max concurrent
                                             // requests!
    } catch (Exception e) {
      throw new ConfigurationException(
          String.format("Error loading model! fullModelPath:%s ex:<omitted>", fullModelPath));
    }

  }

  public float predictSingle(float[][] input) {
    try {
      return predictor.predict(input);
    } catch (TranslateException ex) {
      throw new IllegalArgumentException("Unable to predict with given arguments! ex: " + ex.toString(), ex);
    }
  }

  public List<Float> predictBatch(List<float[][]> inputBatch) {
    try {
      return predictor.batchPredict(inputBatch);
    } catch (TranslateException ex) {
      throw new IllegalArgumentException("Unable to predict with given batch! ex: " + ex.toString(), ex);
    }
  }

  @PreDestroy
  public void cleanup() {
    if (predictor != null)
      predictor.close();
    if (model != null)
      model.close();
  }
}
