package com.mythesis.atd.detector.api;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mythesis.atd.detector.dataformatting.ActivityV4DTO;
import com.mythesis.atd.detector.dataformatting.CombinedHrsAndMetsRaw;
import com.mythesis.atd.detector.dataformatting.ContinuousHeartrateDTO;
import com.mythesis.atd.detector.dataformatting.DataFormatter;

@RestController
@RequestMapping("/api/format")
public class FormatterRestController {

  @PostMapping("/v4_activities")
  public ResponseEntity<float[]> formatV4ActivitiesToMetsInputArray(@RequestBody ActivityV4DTO v4_activities) {
    System.out.println("FormatterRestController: formatting v4 activities: " + v4_activities.toString().hashCode());
    float[] mets = DataFormatter.pickMetsToMinuteIntervalFloats(v4_activities);
    // DEBUGGING: log out mets size
    // System.out.println("FormatterRestController: mets.length = " + mets.length);
    return ResponseEntity.ok().body(mets);
  }

  @PostMapping("/continuous_heartrate")
  public ResponseEntity<float[]> formatV3ContinuousHeartrateToHrInputArray(
      @RequestBody ContinuousHeartrateDTO cont_heartrate) {
    System.out.println(
        "FormatterRestController: formatting v3 continuous-heartrate: " + cont_heartrate.toString().hashCode());
    float[] hrs = DataFormatter.pickHrsToMinuteIntervalFloats(cont_heartrate);

    return ResponseEntity.ok().body(hrs);
  }

  @PostMapping("/combine_to_batch")
  public ResponseEntity<List<float[][]>> combineHrsAndMetsFloatsToCombined30MinWindows(
      @RequestBody CombinedHrsAndMetsRaw hrsAndMetsRaw) {
    float[] hrs = hrsAndMetsRaw.getHrs();
    float[] mets = hrsAndMetsRaw.getMets();
    List<float[][]> combinedHrsAndMets_in30minWindows = DataFormatter.combineHrsAndMetsTo30MinWindowedBatches(hrs,
        mets);
    return ResponseEntity.ok().body(combinedHrsAndMets_in30minWindows);
  }

}
