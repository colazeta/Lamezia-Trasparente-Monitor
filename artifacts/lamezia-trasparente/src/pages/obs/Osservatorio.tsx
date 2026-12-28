import { useEffect, useRef } from "react";
import { mount } from "./catalog.mjs";

export default function Osservatorio() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    return host.current ? mount(host.current) : undefined;
  }, []);
  return <div ref={host} data-osservatorio="D2" />;
}
