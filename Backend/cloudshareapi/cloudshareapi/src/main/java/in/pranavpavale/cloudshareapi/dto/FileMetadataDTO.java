package in.pranavpavale.cloudshareapi.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class FileMetadataDTO {

    private  String id;
    private  String name;
    private  String type;
    private  Long size;
    private String clerkId;
    private Boolean isPublic;
    private  String fileLocation;
    private Instant uploadedAt;
}
