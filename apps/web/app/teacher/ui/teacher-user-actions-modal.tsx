import { EyeOutlined, LinkOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Modal } from "antd";
import { Link } from "react-router";
import type { TeacherUser } from "../domain/teacher-user";

type TeacherUserActionsModalProps = {
  user?: TeacherUser;
  creatingAccessLink: boolean;
  onCreateAccessLink: (user: TeacherUser) => void;
  onClose: () => void;
};

export function TeacherUserActionsModal({
  user,
  creatingAccessLink,
  onCreateAccessLink,
  onClose,
}: TeacherUserActionsModalProps) {
  return (
    <Modal
      title={user ? user.name : "User actions"}
      open={Boolean(user)}
      onCancel={onClose}
      footer={null}
      centered
    >
      {user ? (
        <Flex vertical gap={8}>
          <Link to={`/teacher/users/${user.id}/routines`} onClick={onClose}>
            <Button block icon={<EyeOutlined />}>
              Workouts
            </Button>
          </Link>
          <Link to={`/teacher/users/${user.id}/routines/new`} onClick={onClose}>
            <Button block type="primary" icon={<PlusOutlined />}>
              Build workout
            </Button>
          </Link>
          <Button
            block
            icon={<LinkOutlined />}
            loading={creatingAccessLink}
            onClick={() => onCreateAccessLink(user)}
          >
            Access link
          </Button>
        </Flex>
      ) : null}
    </Modal>
  );
}
