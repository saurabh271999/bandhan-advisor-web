import { useCallback, useState } from 'react';
import * as yup from 'yup';

interface ValidationErrors {
    [key: string]: string;
}

interface UseFormValidationProps {
    schema: yup.ObjectSchema<any>;
    initialValues: Record<string, any>;
}

export const useFormValidation = ({ schema, initialValues }: UseFormValidationProps) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    const validateField = useCallback(async (fieldName: string, value: any) => {
        try {
            await schema.validateAt(fieldName, { ...values, [fieldName]: value });
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[fieldName];
                return newErrors;
            });
            return true;
        } catch (error) {
            if (error instanceof yup.ValidationError) {
                setErrors(prev => ({
                    ...prev,
                    [fieldName]: error.message,
                }));
                return false;
            }
            return false;
        }
    }, [schema, values]);

    const validateForm = useCallback(async () => {
        try {
            await schema.validate(values, { abortEarly: false });
            setErrors({});
            return true;
        } catch (error) {
            if (error instanceof yup.ValidationError) {
                const newErrors: ValidationErrors = {};
                error.inner.forEach(err => {
                    if (err.path) {
                        newErrors[err.path] = err.message;
                    }
                });
                setErrors(newErrors);
                return false;
            }
            return false;
        }
    }, [schema, values]);

    const setValue = useCallback((fieldName: string, value: any) => {
        setValues(prev => ({ ...prev, [fieldName]: value }));

        // Clear error when user starts typing
        if (errors[fieldName]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[fieldName];
                return newErrors;
            });
        }
    }, [errors]);

    const setFieldTouched = useCallback((fieldName: string, isTouched: boolean = true) => {
        setTouched(prev => ({ ...prev, [fieldName]: isTouched }));
    }, []);

    const handleBlur = useCallback((fieldName: string) => {
        setFieldTouched(fieldName, true);
        validateField(fieldName, values[fieldName]);
    }, [validateField, values]);

    const handleChange = useCallback((fieldName: string, value: any) => {
        setValue(fieldName, value);

        // Validate field if it has been touched
        if (touched[fieldName]) {
            validateField(fieldName, value);
        }
    }, [setValue, touched, validateField]);

    const resetForm = useCallback(() => {
        setValues(initialValues);
        setErrors({});
        setTouched({});
    }, [initialValues]);

    const getFieldError = useCallback((fieldName: string) => {
        return touched[fieldName] ? errors[fieldName] : undefined;
    }, [touched, errors]);

    const hasErrors = Object.keys(errors).length > 0;
    const isFormValid = !hasErrors && Object.keys(touched).length > 0;

    return {
        values,
        errors,
        touched,
        setValue,
        setFieldTouched,
        handleChange,
        handleBlur,
        validateField,
        validateForm,
        resetForm,
        getFieldError,
        hasErrors,
        isFormValid,
    };
};
