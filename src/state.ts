/** Link counts that produce shapes nestable into a surface (triangles, squares, hexagons) */
export const LINK_COUNTS = [3, 4, 6] as const;
export type LinkCount = (typeof LINK_COUNTS)[number];

export interface LinkageConfig {
  type: 'linkage';
  length: number;
  diameter: number;
  count: LinkCount;
  moduleCount: number;
  angle: number;
}

export const defaultLinkageConfig: LinkageConfig = {
  type: 'linkage',
  length: 48,
  diameter: 0.5,
  count: 6,
  moduleCount: 1,
  angle: 0,
};

export interface AccordionConfig {
  type: 'accordion';
}

export const defaultAccordionConfig: AccordionConfig = {
  type: 'accordion',
};

export type Config = LinkageConfig | AccordionConfig;

export interface State {
  config: Config;
}

export const defaultState: State = {
  config: defaultLinkageConfig,
};
