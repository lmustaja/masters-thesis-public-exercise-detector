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

  public static float[] pickMetsToMinuteIntervalFloats(ActivityV4DTO v4_activity) {
    ActivityV4DTO.ActivityDay aday = v4_activity.getActivityDays().get(0);
    System.out.println("DataFormatter: - metSamples date = " + aday.getDate());
    // mets samples
    ActivityV4DTO.AllActivitySamples allActivitySamples = aday.getActivitiesPerDevice().get(0).getActivitySamples()
        .get(0);
    ActivityV4DTO.MetSamples metSamples = allActivitySamples.getMetSamples();
    System.out.println("DataFormatter: - metSamples startTime = " + metSamples.getStartTime());
    // ArrayList<Float> mets = new ArrayList<>(metSamples.getMets());
    List<Float> mets = metSamples.getMets();
    Integer metsIntervalMilliseconds = metSamples.getInterval();
    int metsIntervalSeconds = metsIntervalMilliseconds.intValue() / 1000;
    int pickindex_step_size = (int) (60 / metsIntervalSeconds);
    int pick_index = 0;
    // final float[][] resultArray = new float[2][];
    final int arraySize = 60 * 24; // every minute of a day
    float[] resultArray = new float[arraySize];
    // Assuming startTime is 00:00:00 - TODO: take in account!
    assert metSamples.getStartTime().toString() == "00:00:00"; // just asserting for now.
    // mets can be undersized - if missing part of days data
    // -> to counter that, just grow the list size
    // mets.ensureCapacity(arraySize);
    for (int i = 0; i < arraySize; i++) {
      if (pick_index < mets.size()) {
        resultArray[i] = mets.get(pick_index);
      }
      pick_index += pickindex_step_size;
    }
    return resultArray;
  }

}
