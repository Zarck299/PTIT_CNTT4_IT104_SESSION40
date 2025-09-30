import { useMemo, useState } from "react";
import { Button, Form, Input, Modal, Pagination, Select, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { v4 as uuidv4 } from "uuid";

type CategoryStatus = "active" | "inactive";

type CategoryRow = {
  id: string;
  name: string;
  description: string;
  status: CategoryStatus;
};

export default function Categories() {
  const [rows, setRows] = useState<CategoryRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CategoryStatus | undefined>(
    undefined
  );
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    visible: boolean;
    id: string | null;
  }>({ visible: false, id: null });

  const [editConfirm, setEditConfirm] = useState<{
    visible: boolean;
    row: CategoryRow | null;
  }>({ visible: false, row: null });

  const filtered = useMemo(() => {
    return rows
      .filter((r) =>
        search ? r.name.toLowerCase().includes(search.toLowerCase()) : true
      )
      .filter((r) => (statusFilter ? r.status === statusFilter : true));
  }, [rows, search, statusFilter]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const columns: ColumnsType<CategoryRow> = [
    { title: "Tên", dataIndex: "name", key: "name" },
    { title: "Mô tả", dataIndex: "description", key: "description" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (s: string) => (s === "active" ? "Hoạt động" : "Ngừng"),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 160,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button
            size="small"
            type="primary"
            onClick={() => setEditConfirm({ visible: true, row: record })}
          >
            Sửa
          </Button>
          <Button
            size="small"
            danger
            onClick={() => setDeleteConfirm({ visible: true, id: record.id })}
          >
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  function onAdd() {
    setEditing(null);
    setOpen(true);
  }

  function confirmEdit() {
    if (editConfirm.row) {
      setEditing(editConfirm.row);
      setOpen(true);
    }
    setEditConfirm({ visible: false, row: null });
  }

  function confirmDelete() {
    if (deleteConfirm.id) {
      setRows((prev) => prev.filter((r) => r.id !== deleteConfirm.id));
    }
    setDeleteConfirm({ visible: false, id: null });
  }

  interface CategoryFormValues {
    name: string;
    description?: string;
    status: CategoryStatus;
  }

  function onSubmit(values: CategoryFormValues) {
    const next: CategoryRow = {
      id: editing?.id ?? uuidv4(),
      name: values.name,
      description: values.description || "",
      status: values.status,
    };
    setRows((prev) => {
      if (editing) return prev.map((r) => (r.id === editing.id ? next : r));
      return [...prev, next];
    });
    setOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="text-lg font-semibold">Quản lý danh mục</div>
        <Button type="primary" onClick={onAdd}>
          Thêm mới
        </Button>
      </div>

      <div className="flex justify-end gap-3">
        <Select
          placeholder="Trạng thái"
          style={{ width: "200px" }}
          allowClear
          value={statusFilter}
          onChange={(v) => setStatusFilter(v as CategoryStatus | undefined)}
          options={[
            { value: "active", label: "Hoạt động" },
            { value: "inactive", label: "Ngừng" },
          ]}
        />
        <Input
          placeholder="Tìm kiếm"
          style={{ width: "300px" }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Table
        columns={columns}
        dataSource={paged}
        pagination={false}
        rowKey="id"
      />

      <div className="flex justify-end">
        <Pagination
          current={page}
          pageSize={pageSize}
          total={filtered.length}
          onChange={(p) => setPage(p)}
        />
      </div>

      <Modal
        title={editing ? "Sửa danh mục" : "Thêm mới danh mục"}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          layout="vertical"
          onFinish={onSubmit}
          initialValues={editing ?? { status: "active" }}
        >
          <Form.Item
            name="name"
            label="Tên"
            rules={[{ required: true, message: "Nhập tên" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { value: "active", label: "Hoạt động" },
                { value: "inactive", label: "Ngừng" },
              ]}
            />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item noStyle>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setOpen(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit">
                Lưu
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Xác nhận"
        open={editConfirm.visible}
        onOk={confirmEdit}
        onCancel={() => setEditConfirm({ visible: false, row: null })}
        okText="Đồng ý"
        cancelText="Hủy"
      >
        Bạn có chắc muốn sửa danh mục này?
      </Modal>

      <Modal
        title="Xác nhận"
        open={deleteConfirm.visible}
        onOk={confirmDelete}
        onCancel={() => setDeleteConfirm({ visible: false, id: null })}
        okText="Xóa"
        cancelText="Hủy"
      >
        Bạn có chắc muốn xóa danh mục này?
      </Modal>
    </div>
  );
}
