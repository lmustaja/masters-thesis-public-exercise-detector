package com.mythesis.atd.detector.api;

import java.lang.reflect.Array;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mythesis.atd.detector.dataformatting.ActivityV4DTO;
import com.mythesis.atd.detector.dataformatting.DataFormatter;
import com.mythesis.atd.detector.dataformatting.ActivityV4DTO.MetSamples;

@RestController
@RequestMapping("/api/format")
public class FormatterRestController {

  private final DataFormatter dataFormatter;

  public FormatterRestController(DataFormatter dataFormatter) {
    this.dataFormatter = dataFormatter;
  }

  @PostMapping("/v4_activities")
  public ResponseEntity<List<Float>> formatV4ActivitiesToMetsInputArray(@RequestBody ActivityV4DTO v4_activities) {
    System.out.println("FormatterRestController: formatting v4 activities: " + v4_activities.toString().hashCode());
    List<Float> mets = DataFormatter.pickMetsToMinuteIntervalFloats(v4_activities);
    // DEBUGGING: log out mets size
    System.out.println("FormatterRestController: mets.size() = " + mets.size());
    return ResponseEntity.ok().body(mets);
  }

}
