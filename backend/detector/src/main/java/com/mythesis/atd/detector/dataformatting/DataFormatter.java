package com.mythesis.atd.detector.dataformatting;

import java.util.List;

import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;

@Service
public class DataFormatter {

  public static DataFormatter INSTANCE;

  // (Sprint "static"-way) Spring calls this after the bean is fully populated
  @PostConstruct
  public void init() {
    INSTANCE = this;
  }

  public static DataFormatter get() {
    if (INSTANCE == null) {
      throw new IllegalStateException("DataFormatter not initialized yet");
    }
    return INSTANCE;
  }

  public static List<Float> pickMetsToMinuteIntervalFloats(ActivityV4DTO v4_activity) {
    ActivityV4DTO.ActivityDays adays = v4_activity.getActivityDays().get(0);
    // mets samples
    ActivityV4DTO.AllActivitySamples allActivitySamples = adays.getActivitiesPerDevice().get(0).getActivitySamples()
        .get(0);
    ActivityV4DTO.MetSamples metSamples = allActivitySamples.getMetSamples();
    List<Float> mets = metSamples.getMets();
    // final float[][] resultArray = new float[2][];
    final int arraySize = 60 * 60 * 24; // every second of a day
    // final float[] resultArray = new float[arraySize];
    return mets;
  }

}
