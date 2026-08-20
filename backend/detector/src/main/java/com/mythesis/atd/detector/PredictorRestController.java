package com.mythesis.atd.detector;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.Data;

@RestController
@RequestMapping("/api/predict")
public class PredictorRestController {

  private final PredictionService predictionService;

  public PredictorRestController(PredictionService predictionService) {
    this.predictionService = predictionService;
  }

  @GetMapping("/health")
  public ResponseEntity<String> getHealth() {
    return ResponseEntity.ok().body("Detector-service is up and running!");
  }

  @PostMapping("/single")
  public ResponseEntity<PredictionResponse> getSinglePrediction(@RequestBody float[][] input) {
    float prob = predictionService.predictSingle(input);
    PredictionResponse resp = new PredictionResponse(prob);
    return ResponseEntity.ok().body(resp);
  }

  @Data
  public static class PredictionResponse {
    private float probability;

    public PredictionResponse(float probability) {
      this.probability = probability;
    }

  }
}
