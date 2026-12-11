import type { Metadata } from "next";
import Showroom from "./showroom";
import "./showroom.css";

export const metadata: Metadata = {
  title: "3D Showroom | PlayMakers",
  description: "Explore PlayMakers collections in an interactive showroom.",
};

export default function ShowroomPage() {
  return <Showroom />;
}
