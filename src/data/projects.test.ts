import { describe, expect, it } from 'vitest';
import { filterProjects, projects } from './projects';

describe('projects data (honesty rules)', () => {
  it('has unique ids and https links only', () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
    for (const p of projects) {
      for (const url of [p.liveUrl, p.repoUrl]) {
        if (url) expect(url.startsWith('https://')).toBe(true);
      }
    }
  });

  it('live projects have both a live demo and a repo link', () => {
    for (const p of projects.filter((x) => x.status === 'live')) {
      expect(p.liveUrl).toBeTruthy();
      expect(p.repoUrl).toBeTruthy();
    }
  });

  it('TapMate is in progress with no live link or user claims', () => {
    const tapmate = projects.find((p) => p.id === 'tapmate');
    expect(tapmate?.status).toBe('in-progress');
    expect(tapmate?.liveUrl).toBeUndefined();
    expect(tapmate?.description).toMatch(/not live/i);
  });

  it('coming projects are labelled sample slots with no links', () => {
    for (const p of projects.filter((x) => x.status === 'coming')) {
      expect(p.sample).toBe(true);
      expect(p.liveUrl).toBeUndefined();
      expect(p.repoUrl).toBeUndefined();
      expect(p.description).toMatch(/sample slot/i);
    }
  });

  it('filters by status', () => {
    expect(filterProjects(projects, 'all')).toHaveLength(projects.length);
    expect(filterProjects(projects, 'live').every((p) => p.status === 'live')).toBe(true);
    expect(filterProjects(projects, 'live').length).toBeGreaterThan(0);
  });
});
