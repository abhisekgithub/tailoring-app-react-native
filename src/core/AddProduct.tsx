import { Formik, FormikProps } from 'formik';
import { ScrollView } from 'react-native-gesture-handler';
import { Dropdown } from 'react-native-element-dropdown';
import {
  View,
  Text,
  KeyboardAvoidingView,
  Alert,
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Yup from 'yup';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import MtInput from '@/components/MtInput';
import { COLORS } from 'const/colors';
import { PRODUCT_CATEGORIES, PRODUCT_KINDS } from 'const/appConfig';
import MtButton from '@/components/MtButton';
import {
  createProduct,
  getProduct,
  updateProduct,
} from '@/service/productService';
import { listWorkflows } from '@/service/workflowService';

type ProductFormValues = {
  name: string;
  description: string;
  price: string;
  category: string;
  productKind: string;
  workflowId: number | null;
  image: { uri: string } | null;
  existingImageUrl: string;
  measurementFields: Array<{
    fieldKey: string;
    label: string;
    unit: string;
    requiredField: boolean;
  }>;
};
const productValidationSchema = Yup.object().shape({
  name: Yup.string().max(40).min(3).required('Name is required'),
  description: Yup.string().max(200).min(10).required('Description is required'),
  price: Yup.number().typeError('Price must be a number').positive().required(),
  category: Yup.string().required('Category is required'),
  productKind: Yup.string().required('Kind is required'),
});

const emptyValues = {
  name: '',
  description: '',
  price: '',
  category: '',
  productKind: 'READY_MADE',
  workflowId: null as number | null,
  image: null as any,
  existingImageUrl: '' as string,
  measurementFields: [] as {
    fieldKey: string;
    label: string;
    unit: string;
    requiredField: boolean;
  }[],
};

const AddProduct = ({ navigation, route }) => {
  const productId = route?.params?.productId as string | undefined;
  const isEdit = Boolean(productId);

  const [cameraPermission, requestCameraPermission] =
    ImagePicker.useCameraPermissions();
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [initialValues, setInitialValues] = useState(emptyValues);
  const [loadingProduct, setLoadingProduct] = useState(isEdit);
  const formikRef = useRef<FormikProps<ProductFormValues>>(null);

  useLayoutEffect(() => {
    navigation?.setOptions?.({
      title: isEdit ? 'Edit Product' : 'Add Product',
    });
  }, [navigation, isEdit]);

  useFocusEffect(
    useCallback(() => {
      listWorkflows()
        .then((data) => setWorkflows(Array.isArray(data) ? data : []))
        .catch(() => setWorkflows([]));

      if (!productId) {
        setInitialValues(emptyValues);
        formikRef.current?.resetForm?.({ values: emptyValues });
        setLoadingProduct(false);
        return;
      }

      setLoadingProduct(true);
      getProduct(productId)
        .then((p) => {
          const values = {
            name: p.name || '',
            description: p.description || '',
            price: String(p.price ?? ''),
            category: p.category || '',
            productKind: p.productKind || 'READY_MADE',
            workflowId: p.workflowId ?? null,
            image: null,
            existingImageUrl: p.image || '',
            measurementFields: (p.measurementFields || []).map((f: any) => ({
              fieldKey: f.fieldKey || '',
              label: f.label || '',
              unit: f.unit || 'inch',
              requiredField: f.requiredField !== false,
            })),
          };
          setInitialValues(values);
          formikRef.current?.resetForm?.({ values });
        })
        .catch((e) =>
          Alert.alert('Error', e?.message || 'Failed to load product'),
        )
        .finally(() => setLoadingProduct(false));
    }, [productId]),
  );

  async function verifyPermission() {
    if (cameraPermission?.status === 'undetermined') {
      await requestCameraPermission();
    }
    return cameraPermission?.status === 'granted';
  }

  const pickAndResizeImage = async () => {
    const permission = await verifyPermission();
    if (!permission) {
      Alert.alert('Permission required', 'Camera permission is needed');
      return null;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 1,
    });
    if (result.canceled) return null;
    const resized = await ImageManipulator.manipulateAsync(
      result.assets[0].uri,
      [{ resize: { width: 300, height: 300 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
    );
    return {
      uri: resized.uri,
      name: resized.uri.split('/').pop() || 'image.jpg',
      type: 'image/jpeg',
    };
  };

  if (loadingProduct) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.container}>
      <ScrollView style={{ padding: 20, width: '100%' }}>
        <Formik
          innerRef={formikRef}
          initialValues={initialValues}
          enableReinitialize
          validationSchema={productValidationSchema}
          onSubmit={async (data) => {
            try {
              if (
                data.productKind === 'CUSTOM' &&
                data.measurementFields.length === 0
              ) {
                Alert.alert(
                  'Validation',
                  'Custom products need measurement fields',
                );
                return;
              }
              if (isEdit && productId) {
                await updateProduct(productId, data);
                Alert.alert('Success', 'Product updated');
              } else {
                await createProduct(data);
                Alert.alert('Success', 'Product created');
              }
              navigation.navigate('MtProductList');
            } catch (e: any) {
              Alert.alert(
                'Error',
                e?.response?.data?.message || e?.message || 'Failed',
              );
            }
          }}
        >
          {({
            touched,
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            values,
            errors,
          }) => (
            <View>
              <Text style={styles.hint}>
                {isEdit
                  ? 'Update product details, kind, workflow, and measurement fields.'
                  : 'Create a ready-made or custom product.'}
              </Text>
              <Text style={styles.label}>Name</Text>
              <MtInput
                placeholder="Product Name"
                onChangeText={handleChange('name')}
                value={values.name}
                style={{ backgroundColor: COLORS.background }}
                onBlur={handleBlur('name')}
                showError
                touched={touched.name}
                errors={errors.name}
              />
              <Text style={styles.label}>Description</Text>
              <MtInput
                placeholder="Description"
                onChangeText={handleChange('description')}
                value={values.description}
                multiline
                numberOfLines={3}
                style={{ backgroundColor: COLORS.background, height: 80 }}
                onBlur={handleBlur('description')}
                showError
                touched={touched.description}
                errors={errors.description}
              />
              <Text style={styles.label}>Price</Text>
              <MtInput
                placeholder="Price"
                onChangeText={handleChange('price')}
                value={values.price}
                keyboardType="decimal-pad"
                style={{ backgroundColor: COLORS.background }}
                onBlur={handleBlur('price')}
                showError
                touched={touched.price}
                errors={errors.price}
              />
              <Text style={styles.label}>Category</Text>
              <Dropdown
                data={PRODUCT_CATEGORIES}
                valueField="value"
                labelField="label"
                value={values.category}
                onChange={(item) => setFieldValue('category', item.value)}
                style={styles.dropdown}
              />
              <Text style={styles.label}>Product Kind</Text>
              <Dropdown
                data={PRODUCT_KINDS}
                valueField="value"
                labelField="label"
                value={values.productKind}
                onChange={(item) => setFieldValue('productKind', item.value)}
                style={styles.dropdown}
              />
              {values.productKind === 'CUSTOM' && (
                <>
                  <Text style={styles.label}>Workflow</Text>
                  <Dropdown
                    data={workflows.map((w) => ({
                      value: w.workflowId,
                      label: w.name,
                    }))}
                    valueField="value"
                    labelField="label"
                    value={values.workflowId}
                    onChange={(item) => setFieldValue('workflowId', item.value)}
                    style={styles.dropdown}
                  />
                  <Text style={styles.label}>Measurement Fields</Text>
                  {values.measurementFields.map((field, idx) => (
                    <View key={idx} style={styles.fieldRow}>
                      <MtInput
                        placeholder="Label (e.g. Waist)"
                        value={field.label}
                        onChangeText={(t) => {
                          const next = [...values.measurementFields];
                          next[idx] = {
                            ...next[idx],
                            label: t,
                            fieldKey: t.toLowerCase().replace(/\s+/g, '_'),
                          };
                          setFieldValue('measurementFields', next);
                        }}
                        style={{ backgroundColor: COLORS.background, flex: 1 }}
                      />
                      <MtInput
                        placeholder="Unit"
                        value={field.unit}
                        onChangeText={(t) => {
                          const next = [...values.measurementFields];
                          next[idx] = { ...next[idx], unit: t };
                          setFieldValue('measurementFields', next);
                        }}
                        style={{ backgroundColor: COLORS.background, width: 80 }}
                      />
                      <TouchableOpacity
                        onPress={() => {
                          setFieldValue(
                            'measurementFields',
                            values.measurementFields.filter((_, i) => i !== idx),
                          );
                        }}
                      >
                        <Text style={{ color: COLORS.error, padding: 8 }}>X</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                  <MtButton
                    title="Add Measurement Field"
                    onPress={() =>
                      setFieldValue('measurementFields', [
                        ...values.measurementFields,
                        {
                          fieldKey: '',
                          label: '',
                          unit: 'inch',
                          requiredField: true,
                        },
                      ])
                    }
                  />
                </>
              )}
              {!isEdit && (
                <>
                  <Text style={styles.label}>Image (optional)</Text>
                  <MtButton
                    title="Take Photo"
                    onPress={async () => {
                      const img = await pickAndResizeImage();
                      if (img) setFieldValue('image', img);
                    }}
                  />
                </>
              )}
              {(values.image?.uri || values.existingImageUrl) && (
                <ImageBackground
                  source={{
                    uri: values.image?.uri || values.existingImageUrl,
                  }}
                  style={{ margin: 20, width: 120, height: 120 }}
                />
              )}
              <View style={styles.buttonContainer}>
                <MtButton
                  title="Cancel"
                  onPress={() => navigation.navigate('MtProductList')}
                  buttonConfig={{ variant: 'secondary' }}
                />
                <MtButton
                  title={isEdit ? 'Save Changes' : 'Add'}
                  onPress={handleSubmit}
                />
              </View>
            </View>
          )}
        </Formik>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
    color: COLORS.textPrimary,
  },
  hint: {
    color: COLORS.textSecondary,
    marginBottom: 8,
    fontSize: 13,
  },
  dropdown: {
    marginVertical: 8,
    backgroundColor: COLORS.background,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  buttonContainer: {
    marginVertical: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.accent,
  },
  center: { alignItems: 'center', justifyContent: 'center' },
  fieldRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});

export default AddProduct;
