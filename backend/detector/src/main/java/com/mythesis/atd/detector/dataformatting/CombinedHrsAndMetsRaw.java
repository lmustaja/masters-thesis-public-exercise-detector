package com.mythesis.atd.detector.dataformatting;

import lombok.Data;

@Data
public class CombinedHrsAndMetsRaw {

  private float[] hrs;
  private float[] mets;
}
