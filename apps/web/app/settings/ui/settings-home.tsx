import { Card, Flex, Typography } from "antd";
import { Link } from "react-router";

export function SettingsHome() {
  return (
    <Flex vertical gap={16}>
      <Link to="/settings/personal-information" className="no-underline">
        <Card hoverable>
          <Typography.Title level={4} className="!mb-1">
            Personal information
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Name, email, sex, age, height, weight, and password.
          </Typography.Paragraph>
        </Card>
      </Link>
      <Link to="/profile" className="no-underline">
        <Card hoverable>
          <Typography.Title level={4} className="!mb-1">
            Account
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Review your account or delete it.
          </Typography.Paragraph>
        </Card>
      </Link>
    </Flex>
  );
}
