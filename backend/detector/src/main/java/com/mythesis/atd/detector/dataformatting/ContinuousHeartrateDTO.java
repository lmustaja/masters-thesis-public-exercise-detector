package com.mythesis.atd.detector.dataformatting;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
public class ContinuousHeartrateDTO {

  private String polar_user;
  private LocalDate date;
  private List<HeartRateSample> heart_rate_samples;

  @Data
  @AllArgsConstructor
  public static class HeartRateSample {
    private Integer heart_rate;
    private LocalTime sample_time;
  }
}
