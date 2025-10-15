import { apiUrls } from '@/apis/apis';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import usePostQuery from './usePost';

interface UploadResponse {
    status: 'success' | 'failed';
    message: string;
    data?: string;
}

export const useFileUpload = () => {
    const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
    const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);

    // Use your existing post query hook
    const {
        postQuery: uploadImagePost,
        loading: isUploading,
        error: uploadError,
    } = usePostQuery();

    const convertToBase64 = async (uri: string): Promise<string> => {
        try {
            const response = await fetch(uri);
            const blob = await response.blob();

            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64String = reader.result as string;
                    resolve(base64String);
                };
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        } catch (error) {
            throw new Error('Failed to convert image to base64');
        }
    };

    const uploadImage = async (imageUri: string): Promise<string> => {
        try {
            // Convert image to base64
            const base64String = await convertToBase64(imageUri);

            // Upload to backend using your post query hook
            const response = await uploadImagePost({
                url: apiUrls.upload.uploadImage,
                postData: { base64String },
                onSuccess: (response: any) => {
                    console.log("Upload Response:", response);
                    // The response structure is: { data: { status: "success", data: "url" } }
                    const data = response.data || response;
                    if (data.status === 'success' && data.data) {
                        setUploadedImageUrl(data.data);
                    } else {
                        throw new Error(data.message || 'Upload failed');
                    }
                },
                onFail: (error: any) => {
                    console.error("Upload Error:", error);
                    throw new Error(error.message || 'Failed to upload image');
                }
            });

            // The response structure is: { data: { status: "success", data: "url" } }
            const responseData = response.data || response;
            if (responseData.status === 'success' && responseData.data) {
                return responseData.data;
            } else {
                throw new Error(responseData.message || 'Upload failed');
            }
        } catch (error: any) {
            console.error("Upload Error:", error);
            throw new Error(error.message || 'Failed to upload image');
        }
    };

    const pickImage = async (): Promise<string | null> => {
        try {
            // Request permissions
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (permissionResult.granted === false) {
                throw new Error('Permission to access camera roll is required!');
            }

            // Pick image
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
                base64: false,
            });

            if (!result.canceled && result.assets[0]) {
                setSelectedImageUri(result.assets[0].uri);
                return result.assets[0].uri;
            }

            return null;
        } catch (error: any) {
            throw new Error(error.message);
        }
    };

    const takePhoto = async (): Promise<string | null> => {
        try {
            // Request camera permissions
            const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

            if (permissionResult.granted === false) {
                throw new Error('Permission to access camera is required!');
            }

            // Take photo
            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
                base64: false,
            });

            if (!result.canceled && result.assets[0]) {
                setSelectedImageUri(result.assets[0].uri);
                return result.assets[0].uri;
            }

            return null;
        } catch (error: any) {
            throw new Error(error.message);
        }
    };

    const pickVideo = async (): Promise<string | null> => {
        try {
            // Request permissions
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (permissionResult.granted === false) {
                throw new Error('Permission to access camera roll is required!');
            }

            // Pick video
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Videos,
                allowsEditing: true,
                aspect: [16, 9],
                quality: 0.8,
                videoMaxDuration: 60, // 1 minute max
            });

            if (!result.canceled && result.assets[0]) {
                setSelectedImageUri(result.assets[0].uri);
                return result.assets[0].uri;
            }

            return null;
        } catch (error: any) {
            throw new Error(error.message);
        }
    };

    const uploadVideo = async (videoUri: string): Promise<string> => {
        try {
            // Convert video to base64
            const base64String = await convertToBase64(videoUri);

            // Upload to backend using your post query hook
            const response = await uploadImagePost({
                url: apiUrls.upload.uploadVideo,
                postData: { base64String },
                onSuccess: (response: any) => {
                    console.log("Video Upload Response:", response);
                    // The response structure is: { data: { status: "success", data: "url" } }
                    const data = response.data || response;
                    if (data.status === 'success' && data.data) {
                        setUploadedImageUrl(data.data);
                    } else {
                        throw new Error(data.message || 'Upload failed');
                    }
                },
                onFail: (error: any) => {
                    console.error("Video Upload Error:", error);
                    throw new Error(error.message || 'Failed to upload video');
                }
            });

            // The response structure is: { data: { status: "success", data: "url" } }
            const responseData = response.data || response;
            if (responseData.status === 'success' && responseData.data) {
                return responseData.data;
            } else {
                throw new Error(responseData.message || 'Upload failed');
            }
        } catch (error: any) {
            console.error("Video Upload Error:", error);
            throw new Error(error.message || 'Failed to upload video');
        }
    };

    const showImagePicker = (): Promise<string | null> => {
        return new Promise((resolve) => {
            // This will be handled by the component using Alert
            resolve(null);
        });
    };

    const clearError = () => {
        // Clear error from the post query hook
        // This will be handled by the hook itself
    };

    const clearImage = () => {
        setSelectedImageUri(null);
        setUploadedImageUrl(null);
    };

    return {
        // State
        isUploading,
        uploadError,
        selectedImageUri,
        uploadedImageUrl,

        // Actions
        uploadImage,
        pickImage,
        takePhoto,
        pickVideo,
        uploadVideo,
        showImagePicker,
        clearError,
        clearImage,
    };
};
