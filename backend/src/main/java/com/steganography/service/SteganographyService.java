package com.steganography.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;

@Service
public class SteganographyService {

    public byte[] encode(MultipartFile file, String message) throws IOException {
        BufferedImage image = ImageIO.read(new ByteArrayInputStream(file.getBytes()));
        if (image == null) {
            throw new IllegalArgumentException("Invalid image file.");
        }

        // We append a null terminator so we know when to stop decoding
        message += "\0";
        byte[] messageBytes = message.getBytes();
        int messageLength = messageBytes.length;

        int width = image.getWidth();
        int height = image.getHeight();

        int messageIndex = 0;
        int bitIndex = 0;

        // Iterate over pixels and hide the bits
        outer:
        for (int y = 0; y < height; y++) {
            for (int x = 0; x < width; x++) {
                if (messageIndex >= messageLength) {
                    break outer;
                }

                int pixel = image.getRGB(x, y);

                // Extract channels
                int alpha = (pixel >> 24) & 0xff;
                int red = (pixel >> 16) & 0xff;
                int green = (pixel >> 8) & 0xff;
                int blue = pixel & 0xff;

                // Modify Blue channel's LSB
                int bit = (messageBytes[messageIndex] >> (7 - bitIndex)) & 1;
                blue = (blue & 0xFE) | bit; // Clear LSB and set it to 'bit'

                bitIndex++;
                if (bitIndex == 8) {
                    bitIndex = 0;
                    messageIndex++;
                }

                // Put modified channel back
                pixel = (alpha << 24) | (red << 16) | (green << 8) | blue;
                image.setRGB(x, y, pixel);
            }
        }

        if (messageIndex < messageLength) {
            throw new RuntimeException("Image is too small to hold the given message.");
        }

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(image, "png", baos); // Must save as PNG to prevent data loss
        return baos.toByteArray();
    }

    public String decode(MultipartFile file) throws IOException {
        BufferedImage image = ImageIO.read(new ByteArrayInputStream(file.getBytes()));
        if (image == null) {
            throw new IllegalArgumentException("Invalid image file.");
        }

        int width = image.getWidth();
        int height = image.getHeight();

        StringBuilder decodedMessage = new StringBuilder();
        int currentByte = 0;
        int bitIndex = 0;

        for (int y = 0; y < height; y++) {
            for (int x = 0; x < width; x++) {
                int pixel = image.getRGB(x, y);

                int blue = pixel & 0xff;
                int bit = blue & 1; // Get LSB

                currentByte = (currentByte << 1) | bit;
                bitIndex++;

                if (bitIndex == 8) {
                    if (currentByte == 0) { // Null terminator found
                        return decodedMessage.toString();
                    }
                    decodedMessage.append((char) currentByte);
                    currentByte = 0;
                    bitIndex = 0;
                }
            }
        }

        return decodedMessage.toString();
    }
}
