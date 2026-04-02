export const hasResourceAccess = (
  featureAccess: {
    resources?: {
      resourceName: string;
      privilegeTypes: string[];
    }[];
  } | null,
  resourceName: string,
  privilegeType: string
): boolean => {
  return (
    featureAccess?.resources
      ?.find((r) => r.resourceName === resourceName)
      ?.privilegeTypes?.includes(privilegeType) ?? false
  );
};
