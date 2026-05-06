package com.steganography.controller;

import com.steganography.service.SteganographyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Allow requests from our frontend
public class SteganographyController {

    @Autowired
    private SteganographyService steganographyService;

    @PostMapping(value = "/encode", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<byte[]> encodeImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam("message") String message) {
        try {
            byte[] encodedImage = steganographyService.encode(file, message);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.IMAGE_PNG);
            headers.setContentDispositionFormData("attachment", "encoded_image.png");

            return new ResponseEntity<>(encodedImage, headers, HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping(value = "/decode", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> decodeImage(@RequestParam("file") MultipartFile file) {
        try {
            String decodedMessage = steganographyService.decode(file);
            return ResponseEntity.ok(decodedMessage);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to decode image.");
        }
    }
}
