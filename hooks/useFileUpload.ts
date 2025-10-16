import { apiUrls } from '@/apis/apis';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Platform } from 'react-native';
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
            if (Platform.OS === 'web') {
                // For web, uri might be a File object or blob URL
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
            } else {
                // For React Native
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
            }
        } catch (error) {
            console.error('Convert to base64 error:', error);
            throw new Error('Failed to convert file to base64');
        }
    };

    const uploadImage = async (imageUri: string): Promise<string> => {
        try {
            // Convert image to base64
            const base64String = await convertToBase64(imageUri);

            // Upload to backend using your post query hook
            return new Promise((resolve, reject) => {
                uploadImagePost({
                    url: apiUrls.upload.uploadImage,
                    postData: { base64String },
                    onSuccess: (response: any) => {
                        console.log("Upload Response:", response);
                        // The response structure is: { data: { status: "success", data: "url" } }
                        const data = response.data || response;
                        if (data.status === 'success' && data.data) {
                            setUploadedImageUrl(data.data);
                            resolve(data.data);
                        } else {
                            const errorMsg = data.message || 'Upload failed';
                            reject(new Error(errorMsg));
                        }
                    },
                    onFail: (error: any) => {
                        console.error("Upload Error:", error);
                        const errorMsg = error?.response?.data?.message || error?.message || 'Failed to upload image';
                        reject(new Error(errorMsg));
                    }
                });
            });
        } catch (error: any) {
            console.error("Upload Error:", error);
            throw new Error(error.message || 'Failed to upload image');
        }
    };

    const pickImage = async (): Promise<string | null> => {
        try {
            if (Platform.OS === 'web') {
                // For web platform, create a file input
                return new Promise((resolve) => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.style.display = 'none';

                    input.onchange = (event: any) => {
                        const file = event.target.files[0];
                        if (file) {
                            const url = URL.createObjectURL(file);
                            setSelectedImageUri(url);
                            resolve(url);
                        } else {
                            resolve(null);
                        }
                        document.body.removeChild(input);
                    };

                    input.oncancel = () => {
                        document.body.removeChild(input);
                        resolve(null);
                    };

                    document.body.appendChild(input);
                    input.click();
                });
            } else {
                // Request permissions for React Native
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
            }
        } catch (error: any) {
            console.error('Pick image error:', error);
            throw new Error(error.message || 'Failed to pick image');
        }
    };

    const takePhoto = async (): Promise<string | null> => {
        try {
            if (Platform.OS === 'web') {
                // For web platform, create a file input with camera capture
                return new Promise((resolve) => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.capture = 'environment'; // Use back camera if available
                    input.style.display = 'none';

                    input.onchange = (event: any) => {
                        const file = event.target.files[0];
                        if (file) {
                            const url = URL.createObjectURL(file);
                            setSelectedImageUri(url);
                            resolve(url);
                        } else {
                            resolve(null);
                        }
                        document.body.removeChild(input);
                    };

                    input.oncancel = () => {
                        document.body.removeChild(input);
                        resolve(null);
                    };

                    document.body.appendChild(input);
                    input.click();
                });
            } else {
                // Request camera permissions for React Native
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
            }
        } catch (error: any) {
            console.error('Take photo error:', error);
            throw new Error(error.message || 'Failed to take photo');
        }
    };

    const pickVideo = async (): Promise<string | null> => {
        try {
            if (Platform.OS === 'web') {
                // For web platform, create a file input for videos
                return new Promise((resolve) => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'video/*';
                    input.style.display = 'none';

                    input.onchange = (event: any) => {
                        const file = event.target.files[0];
                        if (file) {
                            // Check file size (max 50MB)
                            if (file.size > 50 * 1024 * 1024) {
                                alert('Video file size must be less than 50MB');
                                document.body.removeChild(input);
                                resolve(null);
                                return;
                            }

                            const url = URL.createObjectURL(file);
                            setSelectedImageUri(url);
                            resolve(url);
                        } else {
                            resolve(null);
                        }
                        document.body.removeChild(input);
                    };

                    input.oncancel = () => {
                        document.body.removeChild(input);
                        resolve(null);
                    };

                    document.body.appendChild(input);
                    input.click();
                });
            } else {
                // Request permissions for React Native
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
            }
        } catch (error: any) {
            console.error('Pick video error:', error);
            throw new Error(error.message || 'Failed to pick video');
        }
    };

    const uploadVideo = async (videoUri: string): Promise<string> => {
        try {
            // Convert video to base64
            const base64String = await convertToBase64(videoUri);

            // Upload to backend using your post query hook
            return new Promise((resolve, reject) => {
                uploadImagePost({
                    url: apiUrls.upload.uploadVideo,
                    postData: { base64String },
                    onSuccess: (response: any) => {
                        console.log("Video Upload Response:", response);
                        // The response structure is: { data: { status: "success", data: "url" } }
                        const data = response.data || response;
                        if (data.status === 'success' && data.data) {
                            setUploadedImageUrl(data.data);
                            resolve(data.data);
                        } else {
                            const errorMsg = data.message || 'Upload failed';
                            reject(new Error(errorMsg));
                        }
                    },
                    onFail: (error: any) => {
                        console.error("Video Upload Error:", error);
                        const errorMsg = error?.response?.data?.message || error?.message || 'Failed to upload video';
                        reject(new Error(errorMsg));
                    }
                });
            });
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
