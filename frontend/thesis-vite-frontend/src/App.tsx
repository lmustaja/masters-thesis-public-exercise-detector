import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import heroImg from "./assets/hero.png";
import "./App.css";
import { ViteButton } from "./components/ViteButton";
import TextInput from "./components/TextInput";
// import TextArea from "./components/TextArea";
// import JsonInputArea from "./composite/JsonInputArea";
import CombinedJsonAreaAndChart from "./composite/CombinedJsonAreaAndChart";
import ApiDataFormatters from "./composite/ApiDataFormatters";
import { Providers } from "./data/Providers";
import ApiPredictorInput from "./composite/ApiPredictorInput";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <Providers>
        <section id="center">
          <div className="hero">
            <img
              src={heroImg}
              className="base"
              width="170"
              height="179"
              alt=""
            />
            <img src={reactLogo} className="framework" alt="React logo" />
            <img src={viteLogo} className="vite" alt="Vite logo" />
          </div>
          <div>
            <h1>Predictor-service API Demo</h1>
            <h3>Format Polar-API data for Predictor-service</h3>
            {/* <p>
              Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
              </p> */}
          </div>
          {/* <TextInput label={"label"} type="text" /> */}
          {/* <TextArea label={"label"} /> */}
          {/* <JsonInputArea /> */}
          {/* INITIAL RAW continuous-heartrate json and V4activity json */}
          <ApiDataFormatters />
          <h3>Call /api/predict/batch with auto-formatted input</h3>
          <ApiPredictorInput />

          <h3>Plot predictor results to graph:</h3>
          {/* The final combined json and chart */}
          <CombinedJsonAreaAndChart />
        </section>

        <div className="ticks"></div>

        <section id="next-steps">
          <div id="docs">
            <svg className="icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#documentation-icon"></use>
            </svg>
            <h2>Documentation</h2>
            <p>Your questions, answered</p>
            <ul>
              <li>
                <a href="https://vite.dev/" target="_blank">
                  <img className="logo" src={viteLogo} alt="" />
                  Explore Vite
                </a>
              </li>
              <li>
                <a href="https://react.dev/" target="_blank">
                  <img className="button-icon" src={reactLogo} alt="" />
                  Learn more
                </a>
              </li>
            </ul>
          </div>
        </section>

        <div className="ticks"></div>
        <section id="spacer"></section>
      </Providers>
    </>
  );
}

export default App;
