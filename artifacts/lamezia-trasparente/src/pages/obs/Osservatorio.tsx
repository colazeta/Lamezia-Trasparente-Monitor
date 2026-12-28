import { useEffect, useRef } from "react";
import { mount } from "./catalog.mjs";

export default function Osservatorio() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (host.current) return mount(host.current);
  }, []);
  return <div ref={host} data-osservatorio="D2" />;
}
