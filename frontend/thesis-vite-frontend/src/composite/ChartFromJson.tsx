import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import Zoom from "chartjs-plugin-zoom";
// import "chart.js/auto";
import { Bar } from "react-chartjs-2";
import { dayMinuteToHHmmString } from "../helpers/dayMinuteToHHmmString";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Zoom,
);

const options = {
  responsive: true,
  plugins: {
    zoom: {
      pan: {
        enabled: true,
        mode: "x" as const,
      },
      zoom: {
        wheel: {
          enabled: true,
        },
        pinch: {
          enabled: true,
        },
        mode: "x" as const,
      },
    },
    tooltip: {
      callbacks: {
        title: () => {
          return;
        },
        label: (ttItem) =>
          `${dayMinuteToHHmmString(ttItem.dataIndex, +15, false)}   ${ttItem.parsed.y}`,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        afterBody: (_ttItems) => "", //ttItems[0].label,
      },
    },
    legend: {
      position: "top" as const,
      labels: {
        font: {
          size: 18,
        },
      },
    },
    title: {
      display: true,
      text: "", // title in chart
    },
  },
  scales: {
    y: {
      min: 0.0,
      max: 1.0,
      ticks: {
        font: {
          size: 20,
        },
      },
    },
    x: {
      grid: {
        // display: false,
        // drawTicks: true,
        // tickLenght: 4,
      },
      ticks: {
        display: true,
        autoSkip: false,
        // autoSkip: true,
        // maxTicksLimit: 10,
        font: {
          size: 16,
        },
      },
    },
  },
};

const labels = ["label1", "label2"];
const exampleData: DataSets = {
  labels,
  datasets: [
    {
      label: "Dataset 1",
      data: labels.map(() => Math.random()),
      backgroundColor: "rgba(255, 99, 132, 0.5)",
    },
    // {
    //   label: "Dataset 2",
    //   data: labels.map(() => Math.random()),
    //   backgroundColor: "rgba(53, 162, 235, 0.5)",
    // },
  ],
};

export type DataSet<T> = {
  label: string;
  data: Array<T>;
  backgroundColor?: string;
};

export type DataSets<T = number | string> = {
  labels: Array<string>;
  datasets: Array<DataSet<T>>;
};

export type ChartFromJsonProps<T = number | string> = {
  title?: string;
  datasets?: DataSets<T>;
};

export default function ChartFromData({
  title = "",
  datasets = exampleData,
}: ChartFromJsonProps<number | string>) {
  return (
    <div className="json-chart column full-width">
      <label className="chart-title-label">{title}</label>
      <div className="chart-wrapper full-width">
        <Bar options={options} data={datasets} className="chart" />
        {/* <Chart
          type="line"
          data={{
            datasets: [2, 3, 4],
          }}
        /> */}
      </div>
    </div>
  );
}
