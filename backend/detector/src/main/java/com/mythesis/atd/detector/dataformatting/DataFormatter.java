package com.mythesis.atd.detector.dataformatting;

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

  // public static

}
