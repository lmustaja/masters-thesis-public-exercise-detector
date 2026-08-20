package com.mythesis.atd.detector.api;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mythesis.atd.detector.PredictionService;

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
    List<Float> probList = new ArrayList<>();
    probList.add(prob);
    PredictionResponse resp = new PredictionResponse(probList);
    return ResponseEntity.ok().body(resp);
  }

  @PostMapping("/batch")
  public ResponseEntity<PredictionResponse> getBatchPrediction(@RequestBody List<float[][]> inputBatch) {
    List<Float> probList = predictionService.predictBatch(inputBatch);

    PredictionResponse resp = new PredictionResponse(probList);
    return ResponseEntity.ok().body(resp);
  }

  @Data
  public static class PredictionResponse {
    private List<Float> probabilities;

    public PredictionResponse(List<Float> probabilities) {
      this.probabilities = probabilities;
    }

  }
}
