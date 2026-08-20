package com.mythesis.atd.detector.api;

import java.lang.reflect.Array;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mythesis.atd.detector.dataformatting.ActivityV4DTO;
import com.mythesis.atd.detector.dataformatting.DataFormatter;

@RestController
@RequestMapping("/api/format")
public class FormatterRestController {

  private final DataFormatter dataFormatter;

  public FormatterRestController(DataFormatter dataFormatter) {
    this.dataFormatter = dataFormatter;
  }

  @PostMapping("/v4_activities")
  public ResponseEntity<float[]> formatV4ActivitiesToInputArray(@RequestBody ActivityV4DTO v4_activities) {
    System.out.println("FormatterRestController: formatting v4 activities: " + v4_activities.toString());
    // TODO: pick metSamples.mets to output array.

    // final float[][] resultArray = new float[2][];
    final int arraySize = 60 * 60 * 24; // every second of a day
    final float[] resultArray = new float[arraySize];
    return ResponseEntity.ok().body(resultArray);
  }

}
