export interface Feature {
  featureId: number;
  enabled: number;
  featureType: string;
  featureName: string;
  featureDescription: string;
  resourceActionName: string;
  resourceActionType: string;
}

export interface FeatureRole {
  roleId: number;
  roleName: string;
  roleDescription: string;
  features: Feature[];
}
