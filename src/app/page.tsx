import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 bg-white px-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
          Sleeppo
        </h1>
        <p className="text-sm text-zinc-900/70">
          Log your sleep and keep track of sleep quality.
        </p>
      </div>

      <ButtonGroup id="homePageButtonGroup">
        {/* The analytics page does not exist yet, so this button is inert. */}
        <Button id="goToAnalyticsPageButton" variant="outline">
          Analytics
        </Button>
        <Button id="goToLogsPageButton" variant="outline" render={<Link href="/logs" />}>
          Logs
        </Button>
      </ButtonGroup>
    </div>
  );
}
