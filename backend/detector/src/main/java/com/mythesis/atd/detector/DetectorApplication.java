package com.mythesis.atd.detector;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import com.mythesis.atd.detector.api.PredictorRestController;

@SpringBootApplication
public class DetectorApplication {

	@Autowired
	PredictionService predictionService;

	@Autowired
	PredictorRestController predictorRestController;

	public static void main(String[] args) {
		SpringApplication.run(DetectorApplication.class, args);
	}

}
