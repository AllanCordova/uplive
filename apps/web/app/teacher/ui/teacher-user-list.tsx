import { Button, Flex, Table, Typography } from "antd";
import { Link } from "react-router";
import type { TeacherUser } from "../domain/teacher-user";

type TeacherUserListProps = {
  users: TeacherUser[];
  creatingUserId?: number;
  onCreateAccessLink: (user: TeacherUser) => void;
};

export function TeacherUserList({ users, creatingUserId, onCreateAccessLink }: TeacherUserListProps) {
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
          render: (_, user) => (
            <Flex gap={8} wrap>
              <Link to={`/teacher/users/${user.id}/routines/new`}>
                <Button type="primary">Build workout</Button>
              </Link>
              <Button loading={creatingUserId === user.id} onClick={() => onCreateAccessLink(user)}>
                Access link
              </Button>
            </Flex>
          ),
        },
      ]}
    />
  );
}
