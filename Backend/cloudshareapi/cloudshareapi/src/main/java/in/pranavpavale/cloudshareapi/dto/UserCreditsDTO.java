package in.pranavpavale.cloudshareapi.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserCreditsDTO {

    private String id;
    private String clerkId;
    private Integer credits;
    private String plan;
}