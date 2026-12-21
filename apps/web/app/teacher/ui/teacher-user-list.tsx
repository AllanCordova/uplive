import { EllipsisOutlined } from "@ant-design/icons";
import { Button, Table, Typography } from "antd";
import type { TeacherUser } from "../domain/teacher-user";

type TeacherUserListProps = {
  users: TeacherUser[];
  onOpenActions: (user: TeacherUser) => void;
};

export function TeacherUserList({ users, onOpenActions }: TeacherUserListProps) {
  return (
    <Table
      rowKey="id"
      pagination={false}
      scroll={{ x: true }}
      dataSource={users}
      columns={[
        {
          title: "Name",
          dataIndex: "name",
          ellipsis: true,
          render: (name: string) => <Typography.Text strong>{name}</Typography.Text>,
        },
        {
          title: "Email",
          dataIndex: "email",
          ellipsis: true,
          responsive: ["md"],
        },
        {
          title: "Role",
          dataIndex: "role",
          responsive: ["md"],
        },
        {
          title: "Actions",
          key: "actions",
          width: 72,
          render: (_, user) => (
            <Button
              icon={<EllipsisOutlined />}
              aria-label={`Actions for ${user.name}`}
              onClick={() => onOpenActions(user)}
            />
          ),
        },
      ]}
    />
  );
}
