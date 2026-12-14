"use client";
import { NativeSelect } from "@tinytask/ui/forms/native-select";

import React, { useEffect, useState } from "react";
import { ToolLayout } from "@tinytask/ui/layouts/tool-layout";
import { Button } from "@tinytask/ui/buttons/button";
import { Label } from "@tinytask/ui/forms/label";
import { localDateInputValue } from "@tinytask/utils";
import { Input } from "@tinytask/ui/forms/input";
import { Trash2 } from "lucide-react";

const CITIES = [
  { name: "Los Angeles", zone: "America/Los_Angeles" },
  { name: "Denver", zone: "America/Denver" },
  { name: "Chicago", zone: "America/Chicago" },
  { name: "New York", zone: "America/New_York" },
  { name: "Mexico City", zone: "America/Mexico_City" },
  { name: "São Paulo", zone: "America/Sao_Paulo" },
  { name: "London", zone: "Europe/London" },
  { name: "Paris", zone: "Europe/Paris" },
  { name: "Johannesburg", zone: "Africa/Johannesburg" },
  { name: "Dubai", zone: "Asia/Dubai" },
  { name: "Mumbai", zone: "Asia/Kolkata" },
  { name: "Singapore", zone: "Asia/Singapore" },
  { name: "Tokyo", zone: "Asia/Tokyo" },
  { name: "Sydney", zone: "Australia/Sydney" },
  { name: "Auckland", zone: "Pacific/Auckland" },
];
function partsAt(date: Date, zone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}
// Resolve a wall-clock time in the reference city, including half-hour offsets and DST.
function dateInZone(value: string, minutes: number, zone: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const wallTime = Date.UTC(
    year,
    month - 1,
    day,
    Math.floor(minutes / 60),
    minutes % 60,
  );
  let timestamp = wallTime;
  for (let i = 0; i < 4; i++) {
    const part = partsAt(new Date(timestamp), zone);
    const displayed = Date.UTC(
      part.year,
      part.month - 1,
      part.day,
      part.hour,
      part.minute,
    );
    const correction = wallTime - displayed;
    if (!correction) return new Date(timestamp);
    timestamp += correction;
  }
  return null; // A skipped time when clocks move forward.
}
export default function ZoneZapperPage() {
  const [cities, setCities] = useState([
    "America/New_York",
    "Europe/London",
    "Asia/Tokyo",
  ]);
  const [minutes, setMinutes] = useState(12 * 60);
  const [date, setDate] = useState("");
  useEffect(() => setDate(localDateInputValue()), []);
  const reference = cities[0];
  const referenceName =
    CITIES.find((city) => city.zone === reference)?.name || reference;
  const target = dateInZone(date, minutes, reference);
  const hours = target ? cities.map((zone) => partsAt(target, zone).hour) : [];
  const overlap =
    hours.length > 0 && hours.every((hour) => hour >= 9 && hour < 17);
  return (
    <ToolLayout
      title="Compare time zones"
      description="Find a meeting time across cities."
      sidebarContent={
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="meeting-date">Meeting date</Label>
            <Input
              id="meeting-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="space-y-3">
            <Label htmlFor="meeting-time">Time in {referenceName}</Label>
            <p className="text-2xl font-semibold tabular-nums">
              {String(Math.floor(minutes / 60)).padStart(2, "0")}:
              {String(minutes % 60).padStart(2, "0")}
            </p>
            <input
              id="meeting-time"
              aria-label={`Meeting time in ${referenceName}`}
              className="min-h-11 w-full accent-primary"
              type="range"
              min={0}
              max={1410}
              step={30}
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
            />
            <p className="text-sm text-muted-foreground">
              Times change in 30-minute steps. The first city sets the reference
              time.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="meeting-city">Add a city ({cities.length}/4)</Label>
            <NativeSelect
              id="meeting-city"
              className="min-h-11 w-full rounded-lg border bg-background px-3 text-base"
              disabled={cities.length >= 4}
              value=""
              onChange={(e) => {
                if (e.target.value && !cities.includes(e.target.value))
                  setCities([...cities, e.target.value]);
              }}
            >
              <option value="">Choose a city</option>
              {CITIES.filter((city) => !cities.includes(city.zone)).map(
                (city) => (
                  <option key={city.zone} value={city.zone}>
                    {city.name}
                  </option>
                ),
              )}
            </NativeSelect>
          </div>
        </div>
      }
      previewContent={
        <div className="space-y-4">
          <p
            role="status"
            className="rounded-lg border bg-background p-4 text-base"
          >
            {!target
              ? "Choose a valid date and time. Some times do not exist when clocks move forward."
              : overlap
                ? "This time is within 9 AM–5 PM for all selected cities."
                : "Some cities are outside 9 AM–5 PM. Adjust the time to compare."}
          </p>
          {target &&
            cities.map((zone, index) => {
              const hour = partsAt(target, zone).hour;
              const working = hour >= 9 && hour < 17;
              const name =
                CITIES.find((city) => city.zone === zone)?.name || zone;
              return (
                <section
                  key={zone}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-background p-5"
                >
                  <div>
                    <h2 className="text-lg font-semibold">
                      {name}
                      {index === 0 && (
                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                          Reference city
                        </span>
                      )}
                    </h2>
                    <p
                      className={`mt-1 text-sm ${working ? "text-primary" : "text-muted-foreground"}`}
                    >
                      {working ? "Within work hours" : "Outside work hours"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-2xl font-semibold tabular-nums">
                        {target.toLocaleTimeString(undefined, {
                          timeZone: zone,
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {target.toLocaleDateString(undefined, {
                          timeZone: zone,
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${name}`}
                      disabled={cities.length === 1}
                      onClick={() =>
                        setCities(cities.filter((city) => city !== zone))
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </section>
              );
            })}
          <p className="text-sm text-muted-foreground">
            Work hours are a guide. Check each person’s availability before
            scheduling.
          </p>
        </div>
      }
    />
  );
}
