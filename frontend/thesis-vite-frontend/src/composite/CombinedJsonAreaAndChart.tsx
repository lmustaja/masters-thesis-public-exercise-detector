import JsonInputArea from "./JsonInputArea";
import ChartFromData, { type DataSets } from "./ChartFromJson";
import React from "react";
import { ID_PREDICTOR_OUTPUT } from "./ApiPredictorInput";

export type CombinedJsonAreaAndChartProps = {
  label?: string;
};

const zeroPadded = (str: string | number, am: number = 2): string => {
  const str2: string = `${str}`;
  if (str2.length < am) {
    let zeroes: string = "0";
    while (zeroes.length + str2.length < am) {
      zeroes += "0";
    }
    return zeroes + str2;
  }
  return str2;
};

const dayMinuteToHHmmString = (i: number, onlySharpHours = true): string => {
  const hh = Math.floor(i / 60);
  const mm = i - hh * 60;
  if (onlySharpHours && mm !== 0) {
    return "";
  }
  return `${zeroPadded(hh)}:${zeroPadded(mm)}`;
};

export type BarLabelsAndValues = {
  labels: Array<string>;
  values: Array<number>;
};

export default function CombinedJsonAreaAndChart({
  label = "Predictor API results (probabilities):",
}: CombinedJsonAreaAndChartProps) {
  const [barLabelsAndValues, setBarLabelsAndValues] =
    React.useState<BarLabelsAndValues>({
      labels: ["label1", "label2", "label3"],
      values: [1, 2, 3],
    });

  const onJsonSubmitted = React.useCallback(
    (areaText) => {
      try {
        const parsedJson = JSON.parse(areaText);
        if (parsedJson?.probabilities) {
          const values: Array<number> = parsedJson["probabilities"];
          const labels: Array<string> = values.map(
            (_val, i) => `${dayMinuteToHHmmString(i)}`,
          );
          setBarLabelsAndValues({
            labels,
            values,
          });
        }
      } catch (error) {
        console.error("ERROR: invalid json syntax!", error);
      }
    },
    [setBarLabelsAndValues],
  );

  // formatting chart dataset
  const datasets: DataSets = {
    labels: barLabelsAndValues.labels,
    datasets: [
      {
        label: "bar values",
        data: barLabelsAndValues.values,
        backgroundColor: "#286fb6",
      },
    ],
  };

  return (
    <div className="input-area-and-chart column">
      <div className="json-input-container">
        <JsonInputArea
          jsonId={ID_PREDICTOR_OUTPUT}
          label={label}
          onJsonSubmit={onJsonSubmitted}
          submitButtonText="Update chart"
        />
      </div>
      <div className="chart-container-big full-width">
        <ChartFromData title="Probabilities chart" datasets={datasets} />
      </div>
    </div>
  );
}
