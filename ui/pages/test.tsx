
import React from "react";
import { fabric } from "fabric";

const FabricContext = React.createContext();

export default function App() {
  return (
    <FabricContext.Provider value={React.useRef(null)}>
      <MyToolKit />
      <MyFabric />
    </FabricContext.Provider>
  );
}

const useFabric = () => {
  const canvas = React.useContext(FabricContext);
  const fabricRef = React.useCallback((element) => {
    if (!element) return canvas.current?.dispose();

    canvas.current = new fabric.Canvas(element, {backgroundColor: '#eee'});
    canvas.current.add(new fabric.Rect(
      {top: 100, left: 100, width: 100, height: 100, fill: 'red'}
    ));
  }, []);
  return fabricRef;
};

function MyFabric() {
  const fabricRef = useFabric();
  console.log(fabricRef)
  return <canvas ref={fabricRef} width={640} height={360} />;
}

function MyToolKit() {
  const canvas = React.useContext(FabricContext);
  console.log(canvas);
  const drawRect = () => {
    canvas.current.add(new fabric.Rect(
      {top: 100, left: 100, width: 100, height: 100, fill: 'red'}
    ));
  };
  return <button onClick={drawRect}>Draw</button>;
}
;