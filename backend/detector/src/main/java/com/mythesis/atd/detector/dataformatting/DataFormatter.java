package com.mythesis.atd.detector.dataformatting;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.mythesis.atd.detector.dataformatting.ContinuousHeartrateDTO.HeartRateSample;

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

  public static float[] pickHrsToMinuteIntervalFloats(ContinuousHeartrateDTO cont_heartrate) {
    System.out.println("DataFormatter: - continuous-heartrate date = " + cont_heartrate.getDate());
    List<HeartRateSample> hr_samples = cont_heartrate.getHeart_rate_samples();
    // Debugging - print out first sample time
    LocalTime ltime = hr_samples.get(0).getSample_time();
    System.out.println("DataFormatter: - first hr-sample sample_time: " + ltime);
    System.out.println("DataFormatter: - first hr-sample sample_time.toString(): " + ltime.toString());
    System.out.println("DataFormatter: - first hr-sample sample_time.class.getName(): " + (ltime.getClass().getName()));
    float[] resultArray = convertHeartRateSamplesToHrMinuteIntervalFloats(hr_samples);
    System.out.println("DataFormatter: - hr resultArray.length: " + resultArray.length);
    return resultArray;
  }

  public static List<float[][]> combineHrsAndMetsTo30MinWindowedBatches(float[] hrsPerMin, float[] metsPerMin) {
    assert hrsPerMin.length == 1440; // == total minutes per day
    assert hrsPerMin.length == metsPerMin.length;
    List<float[][]> fullListOf30MinWindows = new ArrayList<>(24 * 60);
    int halfSize = 30 / 2;
    for (int i = halfSize; i < hrsPerMin.length - halfSize; i++) {
      // picking every 30min window, starting from the first 30
      float[][] hrsAndMets30MinWindow = new float[2][30];
      for (int j = 0; j < 30; j++) {
        int pick_index = i - halfSize + j; // == window pos minus half-offset, plus current j inside window
        hrsAndMets30MinWindow[0][j] = hrsPerMin[pick_index];
        hrsAndMets30MinWindow[1][j] = metsPerMin[pick_index];
      }
      // then - add each 30min window/batch to full list
      fullListOf30MinWindows.add(hrsAndMets30MinWindow);
    }
    return fullListOf30MinWindows;
  }

  private static float[] convertHeartRateSamplesToHrMinuteIntervalFloats(List<HeartRateSample> heartRateSamples) {
    assert heartRateSamples.size() > 0;
    int next_sample_index = 0;
    int previousValidHrValue = heartRateSamples.get(0).getHeart_rate().intValue();
    float[] dayMinuteHrArray = new float[60 * 24]; // every minute of the day
    for (int hour = 0; hour < 24; hour++) {
      HeartRateSample nextHrSample = heartRateSamples.get(next_sample_index);
      for (int minute = 0; minute < 60; minute++) {
        // for (int second=0; second<60; second++) {
        // } // seconds can be ignored for minute-interval values,
        // picking first available for that minute
        if (nextHrSample.getSample_time().getHour() == hour && nextHrSample.getSample_time().getMinute() == minute) {
          // new valid sample found for this minute - setting new next
          previousValidHrValue = nextHrSample.getHeart_rate().intValue(); // new valid hr until next matching sample
                                                                          // time
          while (nextHrSample.getSample_time().getMinute() == minute
              && next_sample_index + 1 < heartRateSamples.size()) {
            next_sample_index++; // picking next hr sample - until minute differs
            nextHrSample = heartRateSamples.get(next_sample_index);
          }
        }
        // using previous valid by default - as should by Polar samples definition.
        // for every minute - adding previous valid hr value for continuous
        // minute-interval hr array
        dayMinuteHrArray[hour * 60 + minute] = (float) (previousValidHrValue);
      }
    }
    return dayMinuteHrArray;
  }
}
