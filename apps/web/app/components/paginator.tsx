import { Divider, Flex, Pagination, Typography } from "antd";

type PaginatorProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function Paginator({
  page,
  pageSize,
  total,
  onPageChange,
}: PaginatorProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(page, totalPages);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);

  return (
    <div style={{ marginTop: 8 }}>
      <Divider style={{ margin: "0 0 24px" }} />
      <Flex align="center" justify="space-between" wrap="wrap" gap={12} className="justify-center sm:justify-between">
        <Typography.Text type="secondary" className="!text-xs sm:!text-sm">
          Showing {from}–{to} of {total}
        </Typography.Text>
        <Pagination
          size="small"
          showLessItems
          current={current}
          pageSize={pageSize}
          total={total}
          showSizeChanger={false}
          onChange={onPageChange}
        />
      </Flex>
    </div>
  );
}
