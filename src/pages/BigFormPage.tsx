import {
  DeleteOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Form as AntForm,
  Button,
  Card,
  Col,
  DatePicker,
  Divider,
  Input,
  InputNumber,
  message,
  Radio,
  Rate,
  Row,
  Select,
  Slider,
  Spin,
  Switch,
  Table,
  Tag,
  Tooltip,
} from "antd";
import dayjs from "dayjs";
import { FastField, FieldArray, Form, Formik, useFormikContext } from "formik";
import React, { useEffect, useMemo, useState } from "react";

import {
  fetchAddresses,
  fetchCountries,
  fetchUsers,
  saveDraft,
  validateEmailAsync,
  type AddressRow,
  type ContactRow,
  type Option,
} from "../services/fakeApi";

/** ---------- Types ---------- */

type Values = {
  // Section 1: identity
  firstName: string;
  lastName: string;
  middleName: string;
  email: string;
  username: string;

  // Section 2: profile
  bio: string;
  age: number | null;
  rating: number;
  score: number;
  isActive: boolean;

  // Section 3: selects
  country: string | undefined;
  manager: string | undefined;
  reviewers: string[]; // multi select
  tags: string[]; // multi select
  priority: "low" | "mid" | "high";

  // Section 4: dates
  startDate: string | null;
  endDate: string | null;

  // Section 5: preferences
  budget: number;
  discount: number;
  notifyEmail: boolean;
  notifySms: boolean;

  // Section 6: arrays
  contacts: ContactRow[]; // FieldArray list
  addresses: AddressRow[]; // editable table

  // Section 7: misc
  notes: string;
};

const initialValues: Values = {
  firstName: "",
  lastName: "",
  middleName: "",
  email: "",
  username: "",

  bio: "",
  age: null,
  rating: 3,
  score: 40,
  isActive: true,

  country: undefined,
  manager: undefined,
  reviewers: [],
  tags: [],
  priority: "mid",

  startDate: null,
  endDate: null,

  budget: 1000,
  discount: 0,
  notifyEmail: true,
  notifySms: false,

  contacts: [{ id: "c1", type: "email", value: "" }],
  addresses: [],

  notes: "",
};

/** ---------- Small helpers (Formik + AntD binding) ---------- */

function useFieldError(name: string) {
  const { errors, touched } = useFormikContext<any>();
  const err = (errors as any)?.[name];
  const tch = (touched as any)?.[name];
  return tch && err ? String(err) : undefined;
}

type TextProps = {
  name: keyof Values | string;
  label: string;
  placeholder?: string;
  textarea?: boolean;
};

const TextField = React.memo(function TextField(props: TextProps) {
  const { name, label, placeholder, textarea } = props;
  const error = useFieldError(String(name));

  return (
    <FastField name={String(name)}>
      {({ field }: any) => (
        <AntForm.Item
          label={label}
          validateStatus={error ? "error" : undefined}
          help={error}
        >
          {textarea ? (
            <Input.TextArea {...field} placeholder={placeholder} rows={4} />
          ) : (
            <Input {...field} placeholder={placeholder} />
          )}
        </AntForm.Item>
      )}
    </FastField>
  );
});

type NumberProps = {
  name: keyof Values | string;
  label: string;
  min?: number;
  max?: number;
};

const NumberField = React.memo(function NumberField({
  name,
  label,
  min,
  max,
}: NumberProps) {
  const error = useFieldError(String(name));
  const { setFieldValue } = useFormikContext<any>();

  return (
    <FastField name={String(name)}>
      {({ field }: any) => (
        <AntForm.Item
          label={label}
          validateStatus={error ? "error" : undefined}
          help={error}
        >
          <InputNumber
            value={field.value}
            min={min}
            max={max}
            style={{ width: "100%" }}
            onChange={(v) => setFieldValue(String(name), v)}
          />
        </AntForm.Item>
      )}
    </FastField>
  );
});

type SwitchProps = { name: keyof Values | string; label: string };
const SwitchField = React.memo(function SwitchField({
  name,
  label,
}: SwitchProps) {
  const { setFieldValue } = useFormikContext<any>();
  return (
    <FastField name={String(name)}>
      {({ field }: any) => (
        <AntForm.Item label={label}>
          <Switch
            checked={!!field.value}
            onChange={(v) => setFieldValue(String(name), v)}
          />
        </AntForm.Item>
      )}
    </FastField>
  );
});

type SliderProps = {
  name: keyof Values | string;
  label: string;
  min: number;
  max: number;
};
const SliderField = React.memo(function SliderField({
  name,
  label,
  min,
  max,
}: SliderProps) {
  const { setFieldValue } = useFormikContext<any>();
  return (
    <FastField name={String(name)}>
      {({ field }: any) => (
        <AntForm.Item label={label}>
          <Slider
            value={field.value}
            min={min}
            max={max}
            onChange={(v) => setFieldValue(String(name), v)}
          />
        </AntForm.Item>
      )}
    </FastField>
  );
});

type RateProps = { name: keyof Values | string; label: string };
const RateField = React.memo(function RateField({ name, label }: RateProps) {
  const { setFieldValue } = useFormikContext<any>();
  return (
    <FastField name={String(name)}>
      {({ field }: any) => (
        <AntForm.Item label={label}>
          <Rate
            value={field.value}
            onChange={(v) => setFieldValue(String(name), v)}
          />
        </AntForm.Item>
      )}
    </FastField>
  );
});

type SelectProps = {
  name: keyof Values | string;
  label: string;
  options: Option[];
  mode?: "multiple";
  loading?: boolean;
  onSearch?: (q: string) => void;
};

const SelectField = React.memo(function SelectField({
  name,
  label,
  options,
  mode,
  loading,
  onSearch,
}: SelectProps) {
  const { setFieldValue } = useFormikContext<any>();
  const error = useFieldError(String(name));

  return (
    <FastField name={String(name)}>
      {({ field }: any) => (
        <AntForm.Item
          label={label}
          validateStatus={error ? "error" : undefined}
          help={error}
        >
          <Select
            value={field.value}
            mode={mode}
            showSearch
            allowClear
            loading={loading}
            options={options}
            onSearch={onSearch}
            onChange={(v) => setFieldValue(String(name), v)}
            filterOption={false} // так правильнее при remote search
          />
        </AntForm.Item>
      )}
    </FastField>
  );
});

type DateProps = { name: keyof Values | string; label: string };
const DateField = React.memo(function DateField({ name, label }: DateProps) {
  const { setFieldValue } = useFormikContext<any>();
  const error = useFieldError(String(name));

  return (
    <FastField name={String(name)}>
      {({ field }: any) => (
        <AntForm.Item
          label={label}
          validateStatus={error ? "error" : undefined}
          help={error}
        >
          <DatePicker
            style={{ width: "100%" }}
            value={field.value ? dayjs(field.value) : null}
            onChange={(d) =>
              setFieldValue(String(name), d ? d.toISOString() : null)
            }
          />
        </AntForm.Item>
      )}
    </FastField>
  );
});

/** ---------- Table row cell (memoized) ---------- */
const AddressCell = React.memo(function AddressCell({
  name,
}: {
  name: string;
}) {
  const { values, setFieldValue } = useFormikContext<any>();
  const value = name.split(".").reduce((acc, key) => acc?.[key], values);

  return (
    <Input
      value={value}
      onChange={(e) => setFieldValue(name, e.target.value)}
    />
  );
});

/** ---------- Big Form Page ---------- */

export default function BigFormPage() {
  // async options
  const [countries, setCountries] = useState<Option[]>([]);
  const [users, setUsers] = useState<Option[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // async addresses
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [addressesError, setAddressesError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoadingCountries(true);
      try {
        setCountries(await fetchCountries());
      } catch (e: any) {
        message.error(e.message || "Countries load error");
      } finally {
        setLoadingCountries(false);
      }
    })();

    (async () => {
      setLoadingUsers(true);
      try {
        setUsers(await fetchUsers());
      } catch (e: any) {
        message.error(e.message || "Users load error");
      } finally {
        setLoadingUsers(false);
      }
    })();
  }, []);

  const tagOptions: Option[] = useMemo(
    () =>
      ["urgent", "vip", "internal", "external", "legal", "finance", "dev"].map(
        (t) => ({ label: t, value: t })
      ),
    []
  );

  return (
    <Card title="Big Form (Formik + AntD) — no formik-antd">
      <Formik
        initialValues={initialValues}
        validateOnBlur
        validateOnChange={false} // чтобы не дергать все при каждом символе
        validate={async (values) => {
          const errors: any = {};

          // basic
          if (!values.firstName) errors.firstName = "Required";
          if (!values.lastName) errors.lastName = "Required";
          if (!values.username) errors.username = "Required";

          // async email check
          const emailErr = await validateEmailAsync(values.email);
          if (emailErr) errors.email = emailErr;

          // date logic
          if (values.startDate && values.endDate) {
            if (dayjs(values.startDate).isAfter(dayjs(values.endDate))) {
              errors.endDate = "End date must be after start date";
            }
          }

          return errors;
        }}
        onSubmit={async (values, helpers) => {
          try {
            await saveDraft(values);
            message.success("Saved!");
          } catch (e: any) {
            message.error(e.message || "Save failed");
          } finally {
            helpers.setSubmitting(false);
          }
        }}
      >
        {({ values, setFieldValue, isSubmitting }) => {
          const loadAddresses = async () => {
            setLoadingAddresses(true);
            setAddressesError(null);
            try {
              const rows = await fetchAddresses();
              setFieldValue("addresses", rows, false);
            } catch (e: any) {
              setAddressesError(e.message || "Addresses load error");
            } finally {
              setLoadingAddresses(false);
            }
          };

          useEffect(() => {
            // initial load once
            loadAddresses();
            // eslint-disable-next-line react-hooks/exhaustive-deps
          }, []);

          const columns = useMemo(
            () => [
              {
                title: "City",
                dataIndex: "city",
                render: (_: any, __: any, idx: number) => (
                  <AddressCell name={`addresses.${idx}.city`} />
                ),
              },
              {
                title: "Street",
                dataIndex: "street",
                render: (_: any, __: any, idx: number) => (
                  <AddressCell name={`addresses.${idx}.street`} />
                ),
              },
              {
                title: "ZIP",
                dataIndex: "zip",
                render: (_: any, __: any, idx: number) => (
                  <AddressCell name={`addresses.${idx}.zip`} />
                ),
              },
            ],
            []
          );

          return (
            <Form>
              <AntForm layout="vertical">
                {/* --- Section A: Identity (5+) --- */}
                <Row gutter={16}>
                  <Col span={8}>
                    <TextField
                      name="firstName"
                      label="First Name"
                      placeholder="Almaz"
                    />
                  </Col>
                  <Col span={8}>
                    <TextField
                      name="lastName"
                      label="Last Name"
                      placeholder="..."
                    />
                  </Col>
                  <Col span={8}>
                    <TextField name="middleName" label="Middle Name" />
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col span={8}>
                    <TextField
                      name="email"
                      label="Email (async validate)"
                      placeholder="try: taken@mail.com"
                    />
                  </Col>
                  <Col span={8}>
                    <TextField name="username" label="Username" />
                  </Col>
                  <Col span={8}>
                    <SwitchField name="isActive" label="Is Active" />
                  </Col>
                </Row>

                <Divider />

                {/* --- Section B: Profile (10+) --- */}
                <Row gutter={16}>
                  <Col span={12}>
                    <TextField
                      name="bio"
                      label="Bio"
                      textarea
                      placeholder="Short bio..."
                    />
                  </Col>
                  <Col span={12}>
                    <TextField name="notes" label="Internal Notes" textarea />
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={6}>
                    <NumberField name="age" label="Age" min={0} max={120} />
                  </Col>
                  <Col span={6}>
                    <RateField name="rating" label="Rating" />
                  </Col>
                  <Col span={6}>
                    <SliderField name="score" label="Score" min={0} max={100} />
                  </Col>
                  <Col span={6}>
                    <NumberField name="budget" label="Budget" min={0} />
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={6}>
                    <NumberField
                      name="discount"
                      label="Discount %"
                      min={0}
                      max={100}
                    />
                  </Col>
                  <Col span={6}>
                    <SwitchField name="notifyEmail" label="Notify Email" />
                  </Col>
                  <Col span={6}>
                    <SwitchField name="notifySms" label="Notify SMS" />
                  </Col>

                  <Col span={6}>
                    <FastField name="priority">
                      {({ field }: any) => (
                        <AntForm.Item label="Priority">
                          <Radio.Group
                            value={field.value}
                            onChange={(e) =>
                              setFieldValue("priority", e.target.value)
                            }
                            options={[
                              { label: "Low", value: "low" },
                              { label: "Mid", value: "mid" },
                              { label: "High", value: "high" },
                            ]}
                          />
                        </AntForm.Item>
                      )}
                    </FastField>
                  </Col>
                </Row>

                <Divider />

                {/* --- Section C: Async Selects (5+) --- */}
                <Row gutter={16}>
                  <Col span={8}>
                    <SelectField
                      name="country"
                      label="Country (remote search)"
                      options={countries}
                      loading={loadingCountries}
                      onSearch={async (q) => {
                        setLoadingCountries(true);
                        try {
                          setCountries(await fetchCountries(q));
                        } finally {
                          setLoadingCountries(false);
                        }
                      }}
                    />
                  </Col>

                  <Col span={8}>
                    <SelectField
                      name="manager"
                      label="Manager (remote search)"
                      options={users}
                      loading={loadingUsers}
                      onSearch={async (q) => {
                        setLoadingUsers(true);
                        try {
                          setUsers(await fetchUsers(q));
                        } finally {
                          setLoadingUsers(false);
                        }
                      }}
                    />
                  </Col>

                  <Col span={8}>
                    <SelectField
                      name="reviewers"
                      label="Reviewers (multi)"
                      mode="multiple"
                      options={users}
                      loading={loadingUsers}
                      onSearch={async (q) => {
                        setLoadingUsers(true);
                        try {
                          setUsers(await fetchUsers(q));
                        } finally {
                          setLoadingUsers(false);
                        }
                      }}
                    />
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <SelectField
                      name="tags"
                      label="Tags (multi)"
                      mode="multiple"
                      options={tagOptions}
                    />
                    <div style={{ marginTop: -8 }}>
                      {values.tags.map((t) => (
                        <Tag key={t}>{t}</Tag>
                      ))}
                    </div>
                  </Col>

                  <Col span={6}>
                    <DateField name="startDate" label="Start Date" />
                  </Col>
                  <Col span={6}>
                    <DateField name="endDate" label="End Date" />
                  </Col>
                </Row>

                <Divider />

                {/* --- Section D: FieldArray list (contacts) --- */}
                <Card
                  size="small"
                  title="Contacts (FieldArray)"
                  extra={
                    <FieldArray name="contacts">
                      {({ push }) => (
                        <Button
                          icon={<PlusOutlined />}
                          onClick={() =>
                            push({
                              id: `c_${Date.now()}`,
                              type: "email",
                              value: "",
                            })
                          }
                        >
                          Add contact
                        </Button>
                      )}
                    </FieldArray>
                  }
                >
                  <FieldArray name="contacts">
                    {({ remove }) => (
                      <Row gutter={16}>
                        {values.contacts.map((c, idx) => (
                          <React.Fragment key={c.id}>
                            <Col span={6}>
                              <FastField name={`contacts.${idx}.type`}>
                                {({ field }: any) => (
                                  <AntForm.Item label="Type">
                                    <Select
                                      value={field.value}
                                      options={[
                                        { label: "Email", value: "email" },
                                        { label: "Phone", value: "phone" },
                                      ]}
                                      onChange={(v) =>
                                        setFieldValue(`contacts.${idx}.type`, v)
                                      }
                                    />
                                  </AntForm.Item>
                                )}
                              </FastField>
                            </Col>

                            <Col span={14}>
                              <FastField name={`contacts.${idx}.value`}>
                                {({ field }: any) => (
                                  <AntForm.Item label="Value">
                                    <Input {...field} placeholder="value..." />
                                  </AntForm.Item>
                                )}
                              </FastField>
                            </Col>

                            <Col
                              span={4}
                              style={{ display: "flex", alignItems: "center" }}
                            >
                              <Button
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => remove(idx)}
                              >
                                Remove
                              </Button>
                            </Col>

                            <Col span={24}>
                              <Divider style={{ margin: "8px 0" }} />
                            </Col>
                          </React.Fragment>
                        ))}
                      </Row>
                    )}
                  </FieldArray>
                </Card>

                <Divider />

                {/* --- Section E: Editable table bound to Formik (addresses) --- */}
                <Card
                  size="small"
                  title="Addresses (async load + editable table)"
                  extra={
                    <div style={{ display: "flex", gap: 8 }}>
                      <Tooltip title="Reload from API">
                        <Button
                          icon={<ReloadOutlined />}
                          onClick={loadAddresses}
                        />
                      </Tooltip>
                      <Button
                        icon={<PlusOutlined />}
                        onClick={() =>
                          setFieldValue(
                            "addresses",
                            [
                              ...values.addresses,
                              {
                                id: `a_${Date.now()}`,
                                city: "",
                                street: "",
                                zip: "",
                              },
                            ],
                            false
                          )
                        }
                      >
                        Add row
                      </Button>
                    </div>
                  }
                >
                  {addressesError ? (
                    <Alert type="error" message={addressesError} />
                  ) : (
                    <Spin spinning={loadingAddresses}>
                      <Table
                        rowKey="id"
                        pagination={false}
                        dataSource={values.addresses}
                        columns={columns as any}
                      />
                    </Spin>
                  )}
                </Card>

                <Divider />

                {/* --- Actions --- */}
                <div style={{ display: "flex", gap: 8 }}>
                  <Button
                    onClick={async () => {
                      try {
                        await saveDraft(values);
                        message.success("Draft saved");
                      } catch (e: any) {
                        message.error(e.message || "Draft save failed");
                      }
                    }}
                    disabled={isSubmitting}
                  >
                    Save draft (async)
                  </Button>

                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={isSubmitting}
                  >
                    Submit (async)
                  </Button>
                </div>

                <div style={{ marginTop: 12, color: "#888" }}>
                  Подсказка: попробуй email <b>taken@mail.com</b>, а затем
                  попечатай в Country/Manager — увидишь async.
                </div>
              </AntForm>
            </Form>
          );
        }}
      </Formik>
    </Card>
  );
}
