package com.mythesis.atd.detector;

import java.io.IOException;
import java.nio.file.Paths;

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

  // public static PredictionService INSTANCE;

  @PostConstruct
  public void init() throws ModelException, IOException {
    // INSTANCE = this;
  }

  // NOTE: the default value (:value) is for only mvn builds - see compose.yml
  // for used model for container.
  // @Value("${MODEL_NAME}:LM_SAM_V1.22_mass_tr_7.1_1.5k_e87.0_o2.4_414.420.529.603.606._8.12.tf")
  // private String modelName;

  // @Value("${app.model-path}")
  // private String modelPath;

  // private String modelPath;

  private final String modelsPath = "app/models";

  private PredictionService(@Value("${app.model-path}") String modelPath)
      throws ModelException, IOException, ConfigurationException {
    // final String modelName = AppProperties.getModelNameString();
    // final String fullModelPath = modelsPath + "/" + modelName;
    final String fullModelPath = modelPath;
    System.out.println("Loading model from fullModelPath: " + fullModelPath);
    try {

      Criteria<float[][], Float> criteria = Criteria.builder()
          .setTypes(float[][].class, Float.class)
          .optEngine("TensorFlow")
          // .optModelPath(Paths.get("src/main/resources/models"))
          // .optModelName("LM_SAM_V1.23_mass_adam_9tr_8.3_1.4k_e83.0_o0.0_420.606.628.603.529._4.9.keras")
          // .optModelName("LM_SAM_V1.22_mass_tr_7.1_1.5k_e87.0_o2.4_414.420.529.603.606._8.12.h5")
          // .optModelName("LM_SAM_V1.22_mass_tr_7.1_1.5k_e87.0_o2.4_414.420.529.603.606._8.12.tf")
          // < wrong way for .tf modedls. instead using direct folder to model
          // .optModelPath(Paths
          // .get("src/main/resources/models/LM_SAM_V1.22_mass_tr_7.1_1.5k_e87.0_o2.4_414.420.529.603.606._8.12.tf"))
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

  @PreDestroy
  public void cleanup() {
    if (predictor != null)
      predictor.close();
    if (model != null)
      model.close();
  }
}
