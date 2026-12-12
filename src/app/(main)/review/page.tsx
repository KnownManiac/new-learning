import { redirect } from "next/navigation";

// Review now happens as creature encounters on the journey.
export default function Review() { redirect("/encounter"); }
