import React, { useEffect, useRef } from 'react';
import { Box, Paper, Typography, useTheme } from '@mui/material';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { BigFiveTraits } from '../types/personality.types';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface PersonalityRadarProps {
  traits: BigFiveTraits;
  comparisonTraits?: BigFiveTraits;
  showLabels?: boolean;
  size?: 'small' | 'medium' | 'large';
  interactive?: boolean;
}

const traitLabels: Record<keyof BigFiveTraits, string> = {
  openness: 'Openness',
  conscientiousness: 'Conscientiousness',
  extraversion: 'Extraversion',
  agreeableness: 'Agreeableness',
  neuroticism: 'Emotional Stability',
};

const traitDescriptions: Record<keyof BigFiveTraits, string> = {
  openness: 'Creativity, curiosity, and openness to new experiences',
  conscientiousness: 'Organization, responsibility, and self-discipline',
  extraversion: 'Sociability, energy, and positive emotions',
  agreeableness: 'Compassion, cooperation, and trust',
  neuroticism: 'Emotional stability and stress resistance (inverted)',
};

const PersonalityRadar: React.FC<PersonalityRadarProps> = ({
  traits,
  comparisonTraits,
  showLabels = true,
  size = 'medium',
  interactive = true,
}) => {
  const theme = useTheme();

  const sizeMap = {
    small: { width: 200, height: 200 },
    medium: { width: 300, height: 300 },
    large: { width: 400, height: 400 },
  };

  const data = {
    labels: Object.keys(traitLabels).map(key => traitLabels[key as keyof BigFiveTraits]),
    datasets: [
      {
        label: 'Current Personality',
        data: [
          traits.openness,
          traits.conscientiousness,
          traits.extraversion,
          traits.agreeableness,
          100 - traits.neuroticism, // Invert for "Emotional Stability"
        ],
        backgroundColor: theme.palette.primary.main + '33',
        borderColor: theme.palette.primary.main,
        borderWidth: 2,
        pointBackgroundColor: theme.palette.primary.main,
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: theme.palette.primary.main,
        pointRadius: interactive ? 6 : 4,
        pointHoverRadius: interactive ? 8 : 4,
      },
      ...(comparisonTraits
        ? [
            {
              label: 'Comparison',
              data: [
                comparisonTraits.openness,
                comparisonTraits.conscientiousness,
                comparisonTraits.extraversion,
                comparisonTraits.agreeableness,
                100 - comparisonTraits.neuroticism,
              ],
              backgroundColor: theme.palette.secondary.main + '33',
              borderColor: theme.palette.secondary.main,
              borderWidth: 2,
              pointBackgroundColor: theme.palette.secondary.main,
              pointBorderColor: '#fff',
              pointHoverBackgroundColor: '#fff',
              pointHoverBorderColor: theme.palette.secondary.main,
              pointRadius: 4,
              pointHoverRadius: 6,
            },
          ]
        : []),
    ],
  };

  const options: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: comparisonTraits !== undefined,
        position: 'bottom',
      },
      tooltip: {
        enabled: interactive,
        callbacks: {
          label: function (context) {
            const label = context.dataset.label || '';
            const value = context.parsed.r;
            const traitKey = Object.keys(traitLabels)[context.dataIndex];
            const description = traitDescriptions[traitKey as keyof BigFiveTraits];
            return `${label}: ${value}%`;
          },
          afterLabel: function (context) {
            const traitKey = Object.keys(traitLabels)[context.dataIndex];
            const description = traitDescriptions[traitKey as keyof BigFiveTraits];
            return description;
          },
        },
      },
    },
    scales: {
      r: {
        angleLines: {
          display: true,
          color: theme.palette.divider,
        },
        grid: {
          color: theme.palette.divider,
        },
        pointLabels: {
          display: showLabels,
          font: {
            size: size === 'small' ? 10 : size === 'medium' ? 12 : 14,
          },
          color: theme.palette.text.primary,
        },
        suggestedMin: 0,
        suggestedMax: 100,
        ticks: {
          stepSize: 20,
          display: size !== 'small',
          callback: function (value) {
            return value + '%';
          },
        },
      },
    },
  };

  return (
    <Box
      sx={{
        width: sizeMap[size].width,
        height: sizeMap[size].height,
        position: 'relative',
      }}
    >
      <Radar data={data} options={options} />
    </Box>
  );
};

export default PersonalityRadar;