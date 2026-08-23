import { useState } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Line, Path, Text as SvgText } from "react-native-svg";

import type { CalculationPoint } from "@/types/finance";

export type ChartSeries = {
  key: keyof CalculationPoint;
  label: string;
  color: string;
};

type CalculationChartProps = {
  title: string;
  points: CalculationPoint[];
  series: ChartSeries[];
};

const chartHeight = 220;
const chartPadding = { top: 18, right: 12, bottom: 26, left: 42 };

const formatValue = (value: number): string =>
  value.toLocaleString("fr-FR", { maximumFractionDigits: 0 });

export function CalculationChart({
  title,
  points,
  series,
}: CalculationChartProps) {
  const { width } = useWindowDimensions();
  const [selectedIndex, setSelectedIndex] = useState(points.length - 1);
  const chartWidth = Math.max(width - 40, 280);
  const plotWidth = chartWidth - chartPadding.left - chartPadding.right;
  const plotHeight = chartHeight - chartPadding.top - chartPadding.bottom;
  const values = series.flatMap((item) =>
    points.map((point) => Number(point[item.key])),
  );
  const maximum = Math.max(...values, 1);
  const selectedPoint = points[selectedIndex] ?? points[points.length - 1];

  const pointPosition = (pointIndex: number, value: number) => ({
    x:
      chartPadding.left +
      (points.length === 1
        ? 0
        : (pointIndex / (points.length - 1)) * plotWidth),
    y: chartPadding.top + plotHeight - (value / maximum) * plotHeight,
  });

  return (
    <View className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
      <Text className="text-lg font-bold text-slate-950">{title}</Text>
      <View className="mt-4 overflow-hidden rounded-xl bg-slate-50">
        <Svg width={chartWidth - 32} height={chartHeight}>
          {[0, 0.5, 1].map((ratio) => {
            const y = chartPadding.top + plotHeight - ratio * plotHeight;
            return (
              <Line
                key={ratio}
                x1={chartPadding.left}
                x2={chartWidth - 32 - chartPadding.right}
                y1={y}
                y2={y}
                stroke="#dbe5e1"
                strokeWidth="1"
              />
            );
          })}
          <SvgText x="4" y={chartPadding.top + 4} fill="#64748b" fontSize="10">
            {formatValue(maximum)}
          </SvgText>
          <SvgText
            x="12"
            y={chartPadding.top + plotHeight + 4}
            fill="#64748b"
            fontSize="10"
          >
            0
          </SvgText>
          {series.map((item) => {
            const path = points
              .map((point, pointIndex) => {
                const position = pointPosition(
                  pointIndex,
                  Number(point[item.key]),
                );
                return `${pointIndex === 0 ? "M" : "L"} ${position.x} ${position.y}`;
              })
              .join(" ");
            return (
              <Path
                key={item.key}
                d={path}
                fill="none"
                stroke={item.color}
                strokeWidth="3"
              />
            );
          })}
          {points.map((point, pointIndex) => {
            const position = pointPosition(
              pointIndex,
              Number(point[series[0].key]),
            );
            return (
              <Circle
                key={point.period}
                cx={position.x}
                cy={position.y}
                r={pointIndex === selectedIndex ? 6 : 4}
                fill={series[0].color}
                stroke="#ffffff"
                strokeWidth="2"
                onPress={() => setSelectedIndex(pointIndex)}
              />
            );
          })}
          <SvgText
            x={chartPadding.left}
            y={chartHeight - 6}
            fill="#64748b"
            fontSize="10"
          >
            Période 0
          </SvgText>
          <SvgText
            x={chartWidth - 74}
            y={chartHeight - 6}
            fill="#64748b"
            fontSize="10"
          >
            {`Période ${points[points.length - 1]?.period ?? 0}`}
          </SvgText>
        </Svg>
      </View>
      <View className="mt-3 flex-row flex-wrap gap-x-4 gap-y-2">
        {series.map((item) => (
          <View className="flex-row items-center" key={item.key}>
            <View
              className="mr-2 h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <Text className="text-xs text-slate-500">{item.label}</Text>
          </View>
        ))}
      </View>
      <View className="mt-4 rounded-xl bg-emerald-50 px-3 py-2">
        <Text className="text-xs text-emerald-800">
          Période {selectedPoint.period}
        </Text>
        {series.map((item) => (
          <Text
            className="mt-1 text-sm font-semibold text-emerald-950"
            key={item.key}
          >
            {item.label} : {formatValue(Number(selectedPoint[item.key]))} FCFA
          </Text>
        ))}
      </View>
    </View>
  );
}
