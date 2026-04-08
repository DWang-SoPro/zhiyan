import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../helpers/renderWithProviders';
import { MatchRadarChart } from '@/components/diagnosis/MatchRadarChart';
import { mockDiagnosisReport } from '../helpers/mockData';

describe('MatchRadarChart', () => {
  it('renders SVG element', () => {
    renderWithProviders(
      <MatchRadarChart data={mockDiagnosisReport.radarData.dimensions} />
    );

    const svg = document.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders double-layer polygons (required vs actual)', () => {
    renderWithProviders(
      <MatchRadarChart data={mockDiagnosisReport.radarData.dimensions} />
    );

    const polygons = document.querySelectorAll('polygon');
    expect(polygons.length).toBeGreaterThanOrEqual(2);

    // Find the required polygon (with dashed stroke)
    const requiredPolygon = Array.from(polygons).find((poly) =>
      poly.getAttribute('stroke-dasharray')?.includes('4')
    );
    expect(requiredPolygon).toBeInTheDocument();

    // Find the actual polygon (without dashed stroke, higher opacity)
    const actualPolygon = Array.from(polygons).find(
      (poly) => !poly.getAttribute('stroke-dasharray')
    );
    expect(actualPolygon).toBeInTheDocument();
  });

  it('renders dimension labels', () => {
    renderWithProviders(
      <MatchRadarChart data={mockDiagnosisReport.radarData.dimensions} />
    );

    // Check all dimension labels are rendered
    expect(screen.getByText('技术技能')).toBeInTheDocument();
    expect(screen.getByText('行业经验')).toBeInTheDocument();
    expect(screen.getByText('资质证书')).toBeInTheDocument();
    expect(screen.getByText('软技能')).toBeInTheDocument();
    expect(screen.getByText('关键词覆盖')).toBeInTheDocument();
  });

  it('renders with custom size', () => {
    const customSize = 400;
    renderWithProviders(
      <MatchRadarChart
        data={mockDiagnosisReport.radarData.dimensions}
        size={customSize}
      />
    );

    const svg = document.querySelector('svg');
    expect(svg).toHaveAttribute('width', customSize.toString());
    expect(svg).toHaveAttribute('height', customSize.toString());
  });

  it('renders with default size', () => {
    renderWithProviders(
      <MatchRadarChart data={mockDiagnosisReport.radarData.dimensions} />
    );

    const svg = document.querySelector('svg');
    expect(svg).toHaveAttribute('width', '300');
    expect(svg).toHaveAttribute('height', '300');
  });

  it('renders background grid polygons', () => {
    renderWithProviders(
      <MatchRadarChart data={mockDiagnosisReport.radarData.dimensions} />
    );

    const polygons = document.querySelectorAll('polygon');
    // Should have: 5 grid polygons + required polygon + actual polygon = 7+
    expect(polygons.length).toBeGreaterThanOrEqual(7);
  });

  it('renders axis lines', () => {
    renderWithProviders(
      <MatchRadarChart data={mockDiagnosisReport.radarData.dimensions} />
    );

    const lines = document.querySelectorAll('line');
    // Should have axis lines for each dimension
    expect(lines.length).toBeGreaterThanOrEqual(5);
  });

  it('renders data points (circles)', () => {
    renderWithProviders(
      <MatchRadarChart data={mockDiagnosisReport.radarData.dimensions} />
    );

    const circles = document.querySelectorAll('circle');
    // Should have circles for each dimension (both visible and hit areas)
    expect(circles.length).toBeGreaterThanOrEqual(10); // 5 dimensions x 2 circles each
  });

  it('returns null when data has less than 3 dimensions', () => {
    const { container } = renderWithProviders(
      <MatchRadarChart data={mockDiagnosisReport.radarData.dimensions.slice(0, 2)} />
    );

    expect(container.firstChild).toBeNull();
  });

  it('renders with custom className', () => {
    const { container } = renderWithProviders(
      <MatchRadarChart
        data={mockDiagnosisReport.radarData.dimensions}
        className="custom-class"
      />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});