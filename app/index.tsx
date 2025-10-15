import { Redirect } from "expo-router";

export default function Index() {
  // Redirect to splash screen to handle initial routing properly
  return <Redirect href="/splash" />;
}
